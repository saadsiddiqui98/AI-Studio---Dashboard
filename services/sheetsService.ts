
import { Metric, MetricTrendPoint, SplitMetric } from "../types";

/**
 * Fetches data from a public Google Sheet.
 * Optimized for CORS compatibility by using the /pub endpoint.
 */
export const fetchMetricsFromSheet = async (sheetId: string): Promise<Metric[]> => {
  let url = sheetId.trim();
  let finalUrl = "";

  try {
    // 1. Extract ID and GID
    const gidMatch = url.match(/gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : "0";

    // Handle "long form" published IDs (start with 2PACX-)
    const pubIdMatch = url.match(/spreadsheets\/d\/e\/([a-zA-Z0-9-_]+)/);
    // Handle standard IDs
    const stdIdMatch = url.match(/\/d\/([a-zA-Z0-9-_]{15,})/);
    
    const extractedId = pubIdMatch ? `e/${pubIdMatch[1]}` : (stdIdMatch ? stdIdMatch[1] : url);

    // 2. Construct the most CORS-friendly URL
    // The /pub endpoint with output=csv is the most reliable for client-side fetch
    if (extractedId.startsWith('e/')) {
       finalUrl = `https://docs.google.com/spreadsheets/d/${extractedId}/pub?gid=${gid}&output=csv`;
    } else {
       // Even for standard IDs, /pub is often more CORS-permissive than /export
       finalUrl = `https://docs.google.com/spreadsheets/d/${extractedId}/pub?gid=${gid}&output=csv`;
    }

    // 3. Perform the fetch with explicit CORS mode
    const response = await fetch(finalUrl, {
      mode: 'cors',
      credentials: 'omit', // Do not send cookies (Google blocks CORS if cookies are sent)
    });
    
    if (response.status === 404) {
      throw new Error("Sheet not found. Please ensure you have gone to File > Share > Publish to web.");
    }

    if (!response.ok) {
      throw new Error(`Connection failed (${response.status}). Check if the sheet is truly 'Published to web'.`);
    }
    
    const csvText = await response.text();
    
    if (csvText.trim().toLowerCase().startsWith('<!doctype html')) {
      throw new Error("CORS/Access Error: Google returned a login page. You MUST use the 'Published to web' link, not the 'Share' link.");
    }

    return processGroceryData(csvText);
  } catch (error: any) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error("Network/CORS Error: The request was blocked by the browser. This happens if the sheet isn't 'Published to Web' or if a VPN/AdBlocker is interfering with Google Docs.");
    }
    console.error("Grocery Sync Error:", error);
    throw error;
  }
};

const processGroceryData = (csvText: string): Metric[] => {
  const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length < 2) return [];

  const parseLine = (line: string) => {
    const result = [];
    let cur = "";
    let inQuote = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') inQuote = !inQuote;
      else if (line[i] === ',' && !inQuote) {
        result.push(cur.trim());
        cur = "";
      } else cur += line[i];
    }
    result.push(cur.trim());
    return result;
  };

  const rawHeaders = parseLine(lines[0]);
  const h: Record<string, number> = {};
  rawHeaders.forEach((header, i) => h[header.toLowerCase().trim()] = i);

  const required = ['order_date', 'city', 'customer_type', 'gmv', 'orders', 'mtd_unique_customers'];
  const missing = required.filter(key => h[key] === undefined);
  if (missing.length > 0) {
    throw new Error(`Missing required columns: ${missing.join(', ')}. Please check your spreadsheet headers.`);
  }

  const data: any[] = [];
  for (let i = 1; i < lines.length; i++) {
    const row = parseLine(lines[i]);
    if (row.length < required.length) continue;
    
    data.push({
      date: row[h['order_date']],
      city: row[h['city']],
      type: row[h['customer_type']]?.toUpperCase().trim(),
      gmv: parseFloat(row[h['gmv']]?.replace(/[$,]/g, '')) || 0,
      orders: parseFloat(row[h['orders']]?.replace(/[,]/g, '')) || 0,
      customers: parseFloat(row[h['mtd_unique_customers']]?.replace(/[,]/g, '')) || 0
    });
  }

  const dates = Array.from(new Set(data.map(d => d.date))).sort();
  if (dates.length === 0) return [];
  
  const cities = Array.from(new Set(data.map(d => d.city))).filter(c => c);
  const latestDate = dates[dates.length - 1];
  const prevDate = dates[dates.length - 2];

  const resultMetrics: Metric[] = [];

  const createSet = (cityFilter: string | null) => {
    const getAgg = (date: string) => {
      const rows = data.filter(d => d.date === date && (cityFilter === null || d.city === cityFilter));
      const ftu = rows.filter(r => r.type === 'FTU');
      const ret = rows.filter(r => r.type === 'RETURNING');

      const sum = (arr: any[], key: string) => arr.reduce((acc, curr) => acc + curr[key], 0);

      return {
        total: { gmv: sum(rows, 'gmv'), orders: sum(rows, 'orders'), customers: sum(rows, 'customers') },
        ftu: { gmv: sum(ftu, 'gmv'), orders: sum(ftu, 'orders'), customers: sum(ftu, 'customers') },
        ret: { gmv: sum(ret, 'gmv'), orders: sum(ret, 'orders'), customers: sum(ret, 'customers') }
      };
    };

    const current = getAgg(latestDate);
    const previous = prevDate ? getAgg(prevDate) : current;
    
    const trendDates = dates.slice(-6);
    const getTrend = (key: 'gmv' | 'orders' | 'customers') => 
      trendDates.map(d => ({ month: d, value: getAgg(d).total[key] }));

    const formatBig = (v: number) => v >= 1000000 ? (v/1000000).toFixed(1) + 'M' : v >= 1000 ? (v/1000).toFixed(0) + 'K' : v.toFixed(0);
    const calcChange = (curr: number, prev: number) => prev === 0 ? 0 : parseFloat(((curr - prev) / prev * 100).toFixed(1));

    const cityLabel = cityFilter || "National";

    const metricsConfig = [
      { key: 'gmv', label: 'GMV', prefix: 'Rs. ', suffix: '' },
      { key: 'customers', label: 'Customers', prefix: '', suffix: '' },
      { key: 'orders', label: 'Orders', prefix: '', suffix: '' },
      { key: 'avg_gmv_user', label: 'Avg GMV/user', prefix: 'Rs. ', suffix: '', calc: (d: any) => d.customers > 0 ? d.gmv / d.customers : 0 },
      { key: 'aov', label: 'AOV', prefix: 'Rs. ', suffix: '', calc: (d: any) => d.orders > 0 ? d.gmv / d.orders : 0 },
      { key: 'mopu', label: 'MOPU', prefix: '', suffix: 'x', calc: (d: any) => d.customers > 0 ? d.orders / d.customers : 0 }
    ];

    metricsConfig.forEach(m => {
      const isCalc = !!m.calc;
      const curVal = isCalc ? m.calc!(current.total) : (current.total as any)[m.key];
      const preVal = isCalc ? m.calc!(previous.total) : (previous.total as any)[m.key];
      
      const ftuVal = isCalc ? m.calc!(current.ftu) : (current.ftu as any)[m.key];
      const preFtuVal = isCalc ? m.calc!(previous.ftu) : (previous.ftu as any)[m.key];
      
      const retVal = isCalc ? m.calc!(current.ret) : (current.ret as any)[m.key];
      const preRetVal = isCalc ? m.calc!(previous.ret) : (previous.ret as any)[m.key];

      resultMetrics.push({
        label: `${cityLabel} ${m.label}`,
        value: isCalc ? curVal.toFixed(2) : formatBig(curVal),
        change: calcChange(curVal, preVal),
        prefix: m.prefix,
        suffix: m.suffix,
        trend: calcChange(curVal, preVal) >= 0 ? 'up' : 'down',
        trendData: isCalc ? [] : getTrend(m.key as any),
        split: {
          firstTime: { label: 'FTU', value: isCalc ? ftuVal.toFixed(2) : formatBig(ftuVal), change: calcChange(ftuVal, preFtuVal), prefix: m.prefix, suffix: m.suffix },
          returning: { label: 'Returning', value: isCalc ? retVal.toFixed(2) : formatBig(retVal), change: calcChange(retVal, preRetVal), prefix: m.prefix, suffix: m.suffix }
        }
      });
    });
  };

  createSet(null);
  cities.forEach(city => createSet(city));

  return resultMetrics;
};

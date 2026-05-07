// API utilities for the security monitoring backend.
// Update API_BASE if your EC2 endpoint changes.
export const API_BASE = "http://ec2-54-175-136-96.compute-1.amazonaws.com:8000";

export type Host = { Hostname: string; OSInfo: string };
export type Package = { Hostname: string; Name: string; Version: string; Status: string };
export type Check = { Hostname: string; Name: string; Status: string; Evidence: string };

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}

export const fetchHosts = () => getJSON<Host[]>("/hosts");
export const fetchPackages = () => getJSON<Package[]>("/packages");
export const fetchChecks = () => getJSON<Check[]>("/checks");
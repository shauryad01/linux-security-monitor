from fastapi import FastAPI
from typing import Dict, Any, List

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


hosts_data : List[Dict[str,Any]]=[]

@app.get("/")
def home():
    return {
            "message":"Backend is running"
            }

@app.post("/ingest")
def ingest_data(data: Dict[str,Any]):
    
    hosts_data.append(data)

    print("\n----DATA RECEIVED---")
    print(data)

    return{
        "status":"success",
        "message":"Data successfully received"
            }


@app.get("/hosts")
def get_hosts():
    return [
        {
            "Hostname":host.get("Hostname"),
            "OSInfo":host.get("OSInfo")
            }
        for host in hosts_data
            ]

@app.get("/packages")
def get_packages():
    all_packages=[]

    for host in hosts_data:
        hostname=host.get("Hostname")

        for package in host.get("Packages",[]):
            all_packages.append({
                "Hostname":hostname,
                "Name":package.get("Name"),
                "Version":package.get("Version"),
                "Status":package.get("Status"),
                })
    return all_packages

@app.get("/checks")
def get_checks():

    all_checks = []

    for host in hosts_data:

        hostname = host.get("Hostname")

        for check in host.get("Checks", []):

            all_checks.append({
                "Hostname": hostname,
                "Name": check.get("Name"),
                "Status": check.get("Status"),
                "Evidence": check.get("Evidence")
            })

    return all_checks

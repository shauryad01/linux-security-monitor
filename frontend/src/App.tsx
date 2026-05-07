import { useEffect, useState } from "react";

type Host = {
  Hostname: string;
  OSInfo: string;
};

type Check = {
  Hostname: string;
  Name: string;
  Status: string;
  Evidence: string;
};

type Package = {
  Hostname: string;
  Name: string;
  Version: string;
};

const API_BASE = "http://ec2-54-175-136-96.compute-1.amazonaws.com:8000";

export default function App() {

  const [hosts, setHosts] = useState<Host[]>([]);
  const [checks, setChecks] = useState<Check[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);

  useEffect(() => {

    // Fetch hosts
    fetch(`${API_BASE}/hosts`)
      .then((res) => res.json())
      .then((data) => setHosts(data))
      .catch((err) => console.error("Hosts fetch error:", err));

    // Fetch CIS checks
    fetch(`${API_BASE}/checks`)
      .then((res) => res.json())
      .then((data) => setChecks(data))
      .catch((err) => console.error("Checks fetch error:", err));

    // Fetch packages
    fetch(`${API_BASE}/packages`)
      .then((res) => res.json())
      .then((data) => setPackages(data))
      .catch((err) => console.error("Packages fetch error:", err));

  }, []);

  return (

    <div
      style={{
        padding: "20px",
        fontFamily: "Arial",
        backgroundColor: "#111827",
        minHeight: "100vh",
        color: "white"
      }}
    >

      <h1>Visiblaze Security Dashboard</h1>

      {/* Hosts Section */}
      <h2>Hosts</h2>

      {hosts.map((host) => (

        <div
          key={host.Hostname}
          style={{
            border: "1px solid #374151",
            padding: "15px",
            marginBottom: "15px",
            borderRadius: "10px",
            backgroundColor: "#1f2937"
          }}
        >

          <h3>{host.Hostname}</h3>
          <p>{host.OSInfo}</p>

        </div>
      ))}

      {/* CIS Checks Section */}
      <h2>CIS Checks</h2>

      <table
        border={1}
        cellPadding={10}
        style={{
          width: "100%",
          marginBottom: "30px",
          borderCollapse: "collapse",
          backgroundColor: "#1f2937"
        }}
      >

        <thead>

          <tr>
            <th>Hostname</th>
            <th>Check</th>
            <th>Status</th>
            <th>Evidence</th>
          </tr>

        </thead>

        <tbody>

          {checks.map((check, index) => (

            <tr key={index}>

              <td>{check.Hostname}</td>

              <td>{check.Name}</td>

              <td
                style={{
                  color:
                    check.Status === "PASS"
                      ? "lightgreen"
                      : "#f87171",
                  fontWeight: "bold"
                }}
              >
                {check.Status}
              </td>

              <td>{check.Evidence}</td>

            </tr>
          ))}

        </tbody>

      </table>

      {/* Packages Section */}
      <h2>Installed Packages</h2>

      <table
        border={1}
        cellPadding={10}
        style={{
          width: "100%",
          borderCollapse: "collapse",
          backgroundColor: "#1f2937"
        }}
      >

        <thead>

          <tr>
            <th>Hostname</th>
            <th>Package</th>
            <th>Version</th>
          </tr>

        </thead>

        <tbody>

          {packages.slice(0,20).map((pkg, index) => (

            <tr key={index}>

              <td>{pkg.Hostname}</td>
              <td>{pkg.Name}</td>
              <td>{pkg.Version}</td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}

package main

import 
(
	"bytes"
	"net/http"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"strings"
)


func getOSInfo() string {

	content, err := os.ReadFile("/etc/os-release")

	if err != nil {
		return "Unknown OS"
	}

	lines := strings.Split(string(content), "\n")

	for _, line := range lines {

		if strings.HasPrefix(line, "PRETTY_NAME=") {

			return strings.Trim(line[13:], "\"")
		}
	}

	return "Unknown OS"
}

type Package struct {
	Name string
	Version string
	Status string
}

type CISCheck struct{
	Name string
	Status string
	Evidence string
}

type HostData struct{
	Hostname string
	OSInfo string
	Packages []Package
	Checks []CISCheck
}

func checkSSHRootLogin() CISCheck{
	data,err:=os.ReadFile("/etc/ssh/sshd_config")

	if err!=nil{
		return CISCheck{
			Name: "SSH Root Login Disabled",
			Status: "FAIL",
			Evidence: "Could Not Read sshd_config",
		}
	}
	content:=string(data)
	if strings.Contains(content, "PermitRootLogin no"){
		return CISCheck{
			Name: "SSH Root Login Disabled",
			Status: "PASS",
			Evidence: "PermitRootLogin no found",
		}
	}

	return CISCheck{
		Name: "SSH Root Login Disabled",
		Status: "FAIL",
		Evidence: "Root Login may be enabled",
	}
}



func getInstalledPackages() []Package {
	cmd:=exec.Command("dpkg","-l")

	output,err:=cmd.Output()

	if err!=nil{
		fmt.Println("Failed to get package")
	}

	lines:=strings.Split(string(output),"\n")

	var packages []Package

	for _,line := range lines {
		fields:=strings.Fields(line)

		if len(fields)<3{
			continue
		}
		if fields[0] != "ii"{
			continue
		}

		pkg:=Package{
			Status: fields[0],
			Name: fields[1],
			Version: fields[2],

		}

		packages = append(packages,pkg)
	}

	return packages

}



func checkUFWStatus() CISCheck {

	cmd := exec.Command(
		"/usr/sbin/ufw",
		"status",
	)

	output, err := cmd.CombinedOutput()

	content := strings.TrimSpace(string(output))

	if err != nil {

		return CISCheck{
			Name:   "UFW Running",
			Status: "FAIL",
			Evidence: fmt.Sprintf(
				"Error checking UFW: %s",
				content,
			),
		}
	}

	if strings.Contains(content, "Status: active") {

		return CISCheck{
			Name:     "UFW Running",
			Status:   "PASS",
			Evidence: "UFW is active",
		}
	}

	return CISCheck{
		Name:     "UFW Running",
		Status:   "FAIL",
		Evidence: "UFW is inactive",
	}
}

func checkAuditdStatus() CISCheck {

	cmd := exec.Command(
		"systemctl",
		"is-active",
		"auditd",
	)

	output, err := cmd.CombinedOutput()

	content := strings.TrimSpace(string(output))

	if err != nil {

		if strings.Contains(content, "could not be found") {

			return CISCheck{
				Name:     "Auditd Running",
				Status:   "FAIL",
				Evidence: "auditd is not installed",
			}
		}

		return CISCheck{
			Name:   "Auditd Running",
			Status: "FAIL",
			Evidence: fmt.Sprintf(
				"Error checking auditd: %s",
				content,
			),
		}
	}

	if content == "active" {

		return CISCheck{
			Name:     "Auditd Running",
			Status:   "PASS",
			Evidence: "auditd service is active",
		}
	}

	return CISCheck{
		Name:     "Auditd Running",
		Status:   "FAIL",
		Evidence: "auditd service is inactive",
	}
}


func sendDataToBackend(jsonData []byte){
	url:="http://ec2-54-175-136-96.compute-1.amazonaws.com:8000/ingest"

	response, err := http.Post(
	url,
	"application/json",
	bytes.NewBuffer(jsonData),
	)

	if err!=nil{
		fmt.Println("Error sending data",err)
		return
	}

	defer response.Body.Close()

	fmt.Println(
	"Data sent successfully, Status:", response.Status,
	)
}


func main(){
	hostname, _ := os.Hostname()

	fmt.Println("Hostname: ",hostname)

	osInfo :=getOSInfo()
	fmt.Println("\nOS Info: ")
	fmt.Println(osInfo)

	packages:=getInstalledPackages()

	fmt.Println("\nFirst 10 Packages:")

	for i:=0;i<10&&i<len(packages);i++{
		fmt.Printf("Name: %s | Version: %s\n",
		packages[i].Name,
		packages[i].Version,)
	}

	checks:=[]CISCheck{
		checkSSHRootLogin(),
		checkUFWStatus(),
		checkAuditdStatus(),
	}
	for _,check := range checks{
	fmt.Printf(
		"Check: %s | Status: %s | Evidence: %s\n",
	check.Name, check.Status, check.Evidence,

	)}

	hostData:=HostData{
		Hostname: hostname,
		OSInfo: osInfo,
		Packages: packages,
		Checks: checks,
	}
	jsonData, err :=json.MarshalIndent(
		hostData,
		"",
		"  ",
	)
	if err != nil {
		fmt.Println("Error creating JSON:", err)
		return
	}
	fmt.Println("\nJSON OUTPUT:")
	fmt.Println(string(jsonData))

	sendDataToBackend(jsonData)
}

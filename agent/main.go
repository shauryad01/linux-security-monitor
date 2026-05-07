package main

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
)

func getOSInfo() string {
	data, err:=os.ReadFile("/etc/os-release")

	if err!=nil{
		return "Unknown OS"
	}

	return string(data)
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



 func checkUFWStatus() CISCheck{
 	cmd:=exec.Command(
 		
 		"ufw",
 		"status",
 	)
 	output, err := cmd.Output()
 
 	if err!=nil{
 		return CISCheck{
 			Name:"UFW Running",
 			Status:"FAIL",
 			Evidence:"Could Not Check UFW status",
 		}
 	}
 
 	content := string(output)
 
	if strings.Contains(content, "Status: active"){
 		return CISCheck{
 			
 			Name:"UFW Running",
 			Status:"PASS",
 			Evidence:"UFW service active",
 		}
 	}
 
 		return CISCheck{
 			
 			Name:"UFW Running",
 			Status:"FAIl",
 			Evidence:"UFW service inactive",
		}	
 }


 func checkAuditdStatus() CISCheck{
 	cmd:=exec.Command(
 		"systemctl",
 		"is-active",
 		"auditd",
 	)
 	output, err := cmd.Output()
 
 	if err!=nil{
 		return CISCheck{
 			Name:"Auditd Running",
 			Status:"FAIL",
 			Evidence:"Could Not Check Auditd",
 		}
 	}
 
 	content := strings.TrimSpace(string(output))
 
 	if content == "active"{
 		return CISCheck{
 			
 			Name:"Auditd Running",
 			Status:"PASS",
 			Evidence:"auditd service active",
 		}
 	}
 
 		return CISCheck{
 			
 			Name:"Auditd Running",
 			Status:"FAIl",
 			Evidence:"auditd service inactive",
		}	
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
	}

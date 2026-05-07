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

	sshCheck:=checkSSHRootLogin()

	fmt.Println("\nCIS Check: ")
	fmt.Printf(
		"Check: %s | Status: %s | Evidence: %s",
		sshCheck.Name, sshCheck.Status, sshCheck.Evidence,
	)
}

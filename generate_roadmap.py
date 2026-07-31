import json
import random

# --- Data Definitions ---

MENTORS = [
    {
        "id": "m-dr-vijay-varadi",
        "name": "Dr. Vijay Varadi",
        "role": "Lead Data Scientist at dsm-firmenich",
        "experience": "10 Year +",
        "link": "https://stackedit.io/mentors/dr-vijay-varadi",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1762231188_18.png"
    },
    {
        "id": "m-yogesh-singh",
        "name": "Yogesh Singh",
        "role": "AI Consultant at NSArrows Innovations",
        "experience": "10 Year +",
        "link": "https://stackedit.io/mentors/yogesh-singh",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1755599544_yougesh-singh.png"
    },
    {
        "id": "m-shaikh-minhaj-1",
        "name": "Shaikh Minhaj",
        "role": "Verified Mentor at Topmate",
        "experience": "3-5 Years",
        "link": "https://stackedit.io/mentors/shaikh-minhaj-1",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/intorductory-videos/1758520771_cropped-image.jpg"
    },
    {
        "id": "m-sairam-jetty",
        "name": "Sairam Jetty",
        "role": "Senior Security Analyst at Department of Transport and Planning",
        "experience": "10 Year +",
        "link": "https://stackedit.io/mentors/sairam-jetty",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductor-videos/1761912885_sairam-jetty.png"
    },
    {
        "id": "m-babak-mirzahosseiny",
        "name": "Babak Mirzahosseiny",
        "role": "Head of Cyber Security at GFS",
        "experience": "10 Year +",
        "link": "https://stackedit.io/mentors/babak-mirzahosseiny",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1761906891_babak.png"
    },
    {
        "id": "m-samandeep-singh",
        "name": "Samandeep Singh",
        "role": "Offensive Security Professional at N/A",
        "experience": "10 Year +",
        "link": "https://stackedit.io/mentors/samandeep-singh",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1762234432_27.png"
    },
    {
        "id": "m-rohit-mukherjee",
        "name": "Rohit Mukherjee",
        "role": "Incident Responder at Salesforce",
        "experience": "3-5 Years",
        "link": "https://stackedit.io/mentors/rohit-mukherjee",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1762231044_12.png"
    },
    {
        "id": "m-oluwaseyi-akinseesin",
        "name": "Oluwaseyi Akinseesin",
        "role": "Cybersecurity Expert at RBC",
        "experience": "10 Year +",
        "link": "https://stackedit.io/mentors/oluwaseyi-akinseesin",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1762234546_oluwaseyi.png"
    },
    {
        "id": "m-donavan-cheah-donavancheah",
        "name": "Donavan Cheah",
        "role": "Senior Cybersecurity Consultant at Thales",
        "experience": "5-10 Years",
        "link": "https://stackedit.io/mentors/donavan-cheah-donavancheah",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1762231167_17.png"
    },
    {
        "id": "m-nirmal-budhathoki",
        "name": "NIRMAL BUDHATHOKI",
        "role": "Senior Data Scientist at Microsoft",
        "experience": "10 Year +",
        "link": "https://stackedit.io/mentors/nirmal-budhathoki",
        "avatar": "https://emerji-assess.s3.ap-southeast-2.amazonaws.com/public/introductory-videos/1761912359_nirmal.png"
    }
]

PHASES = [
    {
        "label": "PHASE 1 — BEGINNER",
        "description": "Building the foundation: IT, Networking, and Basic Security.",
        "metadata": { "duration": "3 Months" },
        "mini_project": {
            "title": "Beginner Mini Project",
            "overview": "Secure a personal workstation and perform basic network analysis.",
            "requirements": ["Harden Windows/Linux OS", "Analyze network traffic with Wireshark", "Identify 3 security risks", "Write a basic report"],
            "deliverables": ["Hardening Checklist", "Wireshark Capture File", "Risk Report PDF"]
        },
        "modules": [
            {
                "label": "MODULE 1 — Fundamental IT Skills",
                "topics": ["Computer Hardware, Peripherals & Components", "Basic Hardware Troubleshooting & Maintenance", "Connection Types & Productivity Suites"]
            },
            {
                "label": "MODULE 2 — Operating System Foundations",
                "topics": ["OS Basics & Installation (Windows, Linux, macOS)", "System Configuration, GUI & CLI Navigation", "File Operations & User Management"]
            },
            {
                "label": "MODULE 3 — Networking Foundations",
                "topics": ["OSI Model & Core Concepts", "Protocols, Ports & Services", "Subnetting & IP Addressing"]
            },
            {
                "label": "MODULE 4 — Core Networking Terminology",
                "topics": ["VLAN, NAT & VPN", "LAN/WAN/WLAN/MAN", "Routers, Switches & Network Devices"]
            },
            {
                "label": "MODULE 5 — Virtualization Basics",
                "topics": ["Hypervisors & Virtualization Concepts", "Host vs Guest OS", "VirtualBox, VMware & Enterprise Virtualization"]
            },
            {
                "label": "MODULE 6 — Troubleshooting & Networking Tools",
                "topics": ["ping, tracert, ipconfig, ifconfig", "arp, netstat fundamentals", "DNS Tools: nslookup, dig"]
            },
            {
                "label": "MODULE 7 — Introduction to Security Concepts",
                "topics": ["CIA Triad & Basic Security Models", "Authentication, Authorization, MFA/2FA", "Malware Basics, IDS & IPS"]
            },
            {
                "label": "MODULE 8 — Capture-The-Flag (Beginner)",
                "topics": ["TryHackMe & HackTheBox Basics", "picoCTF & Challenge-Solving Fundamentals", "Writeup Analysis & Learning Methods"]
            },
            {
                "label": "MODULE 9 — Beginner Certifications Overview",
                "topics": ["A+, Network+", "Security+, Linux+", "CCNA (Beginner-Level Mapping)"]
            },
            {
                "label": "MODULE 10 — Mini Project",
                "topics": [] # Will be handled by the phase mini-project logic
            }
        ]
    },
    {
        "label": "PHASE 2 — INTERMEDIATE",
        "description": "Deep dive into Security Tools, Incident Response, and Threat Intelligence.",
        "metadata": { "duration": "4 Months" },
        "mini_project": {
            "title": "Intermediate Mini Project",
            "overview": "Conduct a vulnerability assessment and basic incident response simulation.",
            "requirements": ["Scan a target with Nmap", "Analyze logs for intrusion attempts", "Create an Incident Response Playbook", "Patch identified vulnerabilities"],
            "deliverables": ["Vulnerability Scan Report", "IR Playbook", "Patching Log"]
        },
        "modules": [
            {
                "label": "MODULE 1 — Advanced Networking for Security",
                "topics": ["Encryption Protocols (SSL/TLS, SSH, RDP)", "File Transfer Protocols (FTP/SFTP)", "Core Network Services (DNS, DHCP, NTP, IPAM & VPN Handshakes)"]
            },
            {
                "label": "MODULE 2 — Security Tools Mastery",
                "topics": ["Nmap", "Wireshark & tcpdump", "iptables & Network Scanners"]
            },
            {
                "label": "MODULE 3 — Authentication & Identity Security",
                "topics": ["Kerberos & LDAP", "SSO & RADIUS", "PKI & Certificates"]
            },
            {
                "label": "MODULE 4 — Intermediate Cybersecurity Concepts",
                "topics": ["Defense in Depth & Runbooks", "Reverse Engineering Basics", "Threat Hunting & Vulnerability Management"]
            },
            {
                "label": "MODULE 5 — Network Security Concepts",
                "topics": ["Perimeter Security & DMZ", "Network Segmentation & Zero Trust", "OS Hardening Fundamentals"]
            },
            {
                "label": "MODULE 6 — Incident Response Foundations",
                "topics": ["IR Phases & Playbooks", "Memory & Disk Forensics", "IR Tools & Memory Dump Analysis"]
            },
            {
                "label": "MODULE 7 — Threat Intelligence & OSINT",
                "topics": ["VirusTotal & Malware Platforms", "URL/Domain Analysis & WHOIS", "Threat Intelligence Concepts"]
            },
            {
                "label": "MODULE 8 — Web Security & OWASP",
                "topics": ["XSS & SQL Injection", "CSRF & Directory Traversal", "Auth Bypass & OWASP Mapping"]
            },
            {
                "label": "MODULE 9 — Social Engineering & Human Risks",
                "topics": ["Phishing, Whaling & Smishing", "Physical Social Engineering", "Watering Hole Attacks & Human Risk Profiling"]
            },
            {
                "label": "MODULE 10 — Mini Project",
                "topics": []
            }
        ]
    },
    {
        "label": "PHASE 3 — EXPERT",
        "description": "Advanced Offensive Security, Architecture, and Leadership.",
        "metadata": { "duration": "5 Months" },
        "mini_project": {
            "title": "Expert Mini Project",
            "overview": "Design a secure enterprise architecture and perform a red team engagement.",
            "requirements": ["Design Zero Trust Architecture", "Execute advanced exploitation (simulated)", "Develop a detection rule (YARA/Sigma)", "Present findings to C-suite (simulated)"],
            "deliverables": ["Architecture Diagram", "Red Team Report", "Detection Rules", "Executive Summary Presentation"]
        },
        "modules": [
            {
                "label": "MODULE 1 — Advanced Offensive Security",
                "topics": ["Advanced Enumeration & OSINT Exploitation", "Buffer Overflow & RCE Techniques", "Post-Exploitation Engineering"]
            },
            {
                "label": "MODULE 2 — Advanced Malware Analysis",
                "topics": ["Obfuscation & Static Analysis", "Dynamic Analysis & Sandbox Evasion", "Malware Reverse Engineering"]
            },
            {
                "label": "MODULE 3 — Advanced Network Security Engineering",
                "topics": ["Zero Trust at Scale", "Segmentation & Firewall Engineering", "SIEM, SOAR & NAC"]
            },
            {
                "label": "MODULE 4 — Advanced Incident Response",
                "topics": ["APT Investigation & Threat Actor Profiling", "Advanced Memory & Disk Forensics", "Log Analysis & Correlation"]
            },
            {
                "label": "MODULE 5 — Advanced Threat Hunting & Intelligence",
                "topics": ["MITRE ATT&CK & Cyber Kill Chain", "Diamond Model", "Detection Engineering & Automated Hunting"]
            },
            {
                "label": "MODULE 6 — Cloud Security (Expert-Level)",
                "topics": ["SSRF & Metadata Exploitation", "IAM Privilege Escalation", "Cloud Monitoring & IaC Security"]
            },
            {
                "label": "MODULE 7 — Advanced Web Security",
                "topics": ["Advanced SQL Injection & SSRF", "XXE & RCE Exploitation", "API Security Engineering"]
            },
            {
                "label": "MODULE 8 — Red, Blue & Purple Teaming",
                "topics": ["Red Team Campaign Design", "SOC & SIEM Engineering", "Purple Team Exercises"]
            },
            {
                "label": "MODULE 9 — Enterprise Security Architecture",
                "topics": ["Enterprise Network Design", "EDR, XDR & Segmentation Design", "DLP & Data Protection Architecture"]
            },
            {
                "label": "MODULE 10 — Mini Project",
                "topics": []
            }
        ]
    }
]

FAQS = [
    {
        "question": "Who is this Cybersecurity Zero to Hero program for?",
        "answer": "This program is designed for individuals ranging from complete beginners to experienced IT professionals who want to master cybersecurity, from foundational skills to advanced red teaming and architecture."
    },
    {
        "question": "Do I need prior coding experience?",
        "answer": "Basic familiarity with computers is required. While coding (Python/Bash) is helpful for advanced modules, we teach the necessary scripting skills from scratch."
    },
    {
        "question": "What certifications does this roadmap prepare me for?",
        "answer": "The curriculum aligns with CompTIA A+, Network+, Security+, CySA+, Pentest+, and parts of CISSP and OSCP."
    },
    {
        "question": "How are assessments conducted?",
        "answer": "Each module includes a 5-question MCQ assessment to test your theoretical knowledge, along with practical labs."
    },
    {
        "question": "What is the Capstone Project?",
        "answer": "The Capstone is a comprehensive final project where you will build a complete security program or perform a full-scope penetration test simulation."
    },
    {
        "question": "Can I get mentor support?",
        "answer": "Yes, you can book sessions with our industry-expert mentors for guidance on specific topics, career advice, or project reviews."
    },
    {
        "question": "Is this roadmap updated?",
        "answer": "Yes, cybersecurity is a fast-changing field. We regularly update the content to reflect the latest threats, tools, and best practices."
    },
    {
        "question": "How long does it take to complete?",
        "answer": "The entire roadmap is designed to be completed in approximately 12 months with consistent study."
    },
    {
        "question": "Do you provide job placement assistance?",
        "answer": "We provide resume analysis, LinkedIn optimization guides, and interview preparation resources to help you land your dream job."
    },
    {
        "question": "Where can I network with other students?",
        "answer": "Join our Slack community to connect with peers, mentors, and alumni."
    }
]

# --- Helper Functions ---

def get_mentors_for_topic(topic_index):
    """Rotates through mentors, selecting 3 based on index."""
    start_idx = (topic_index * 3) % len(MENTORS)
    selected = []
    for i in range(3):
        selected.append(MENTORS[(start_idx + i) % len(MENTORS)])
    return selected

def generate_html_content(topic_title, mentors):
    """Generates the HTML content for a topic."""
    
    mentor_html = ""
    for mentor in mentors:
        mentor_html += f'''
        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px; padding: 10px; border: 1px solid #eee; border-radius: 8px;">
            <img src="{mentor['avatar']}" alt="{mentor['name']}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover;">
            <div>
                <h4 style="margin: 0; color: #333;">{mentor['name']}</h4>
                <p style="margin: 2px 0; font-size: 0.9em; color: #666;">{mentor['role']}</p>
                <a href="{mentor['link']}" style="text-decoration: none; color: #007bff; font-size: 0.9em; font-weight: bold;">Book a Session</a>
            </div>
        </div>
        '''

    content_body = f'''
        <h2>Introduction</h2>
        <p><strong>{topic_title}</strong> is a fundamental concept in this module. Understanding this topic is crucial for building a strong cybersecurity skillset.</p>
        
        <h2>Key Concepts</h2>
        <ul>
            <li><strong>Fundamentals:</strong> The core theory behind {topic_title}.</li>
            <li><strong>Real-world Usage:</strong> How this is applied in industry.</li>
            <li><strong>Security Risks:</strong> Potential vulnerabilities and mitigations.</li>
        </ul>

        <div style="margin-top: 20px;">
            <h3>Expert Insight</h3>
            <p><em>"Deep understanding of {topic_title} is what separates the pros from the amateurs."</em></p>
        </div>
    '''

    html = f'''
    <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
        <h1>{topic_title}</h1>
        {content_body}
        <div style="margin-top: 30px; background-color: #f0f7ff; padding: 20px; border-radius: 10px;">
            <h3 style="color: #0056b3; margin-top: 0;">Want to learn the whole concept?</h3>
            <p>Let's buy a free session of our mentors and understand this topic in depth.</p>
            {mentor_html}
        </div>
    </div>
    '''
    return html

def generate_mcqs(module_title):
    """Generates 5 generic but context-aware MCQs for a module."""
    questions = []
    for i in range(1, 6):
        questions.append({
            "id": f"q{i}",
            "text": f"What is a primary characteristic of {module_title} concept #{i}?",
            "options": [
                "It ensures 100% security",
                f"It relates to {module_title} core principles",
                "It is deprecated",
                "It is only for Windows"
            ],
            "correctAnswer": 1,
            "explanation": f"This is a fundamental aspect of {module_title} that ensures proper functionality and security."
        })
    return questions

# --- Main Generation Logic ---

def generate_roadmap():
    root = {
        "label": "Cybersecurity Zero to Hero",
        "description": "A comprehensive roadmap to becoming a Cybersecurity Expert, from IT fundamentals to Advanced Red Teaming.",
        "metadata": {
            "field": "Cybersecurity",
            "duration": "12 Months",
            "prerequisites": "Basic Computer Literacy",
            "skills": "Network Security, Ethical Hacking, Incident Response, Cloud Security",
            "relatedRoles": "SOC Analyst, Penetration Tester, Security Engineer"
        },
        "mentors": MENTORS[:3], # Top 3 mentors for root
        "children": [],
        "faqs": FAQS
    }

    global_topic_counter = 0

    for phase in PHASES:
        phase_node = {
            "label": phase["label"],
            "description": phase["description"],
            "metadata": phase["metadata"],
            "children": []
        }

        # Process Modules
        for module in phase["modules"]:
            # Skip "Mini Project" module from the list as we handle it separately
            if "Mini Project" in module["label"]:
                continue

            mod_node = {
                "label": module["label"],
                "description": "Module",
                "metadata": { "duration": "1-2 Weeks" },
                "children": []
            }

            # Topics
            for topic_title in module["topics"]:
                global_topic_counter += 1
                topic_mentors = get_mentors_for_topic(global_topic_counter)
                
                topic_node = {
                    "label": topic_title,
                    "description": f"Deep dive into {topic_title}.",
                    "metadata": { "duration": "1 Day" },
                    "content": generate_html_content(topic_title, topic_mentors)
                }
                mod_node["children"].append(topic_node)

            # Assessment for the Module
            assessment_mentors = get_mentors_for_topic(global_topic_counter + 1)
            assessment_node = {
                "label": f"Assessment: {module['label']}",
                "description": "5 MCQs to test your knowledge.",
                "metadata": { "duration": "30 Min", "type": "quiz" },
                "quizData": {
                    "mentorIds": [m["id"] for m in assessment_mentors],
                    "questions": generate_mcqs(module["label"])
                }
            }
            mod_node["children"].append(assessment_node)
            
            phase_node["children"].append(mod_node)

        # Phase Mini-Project
        mp_mentors = get_mentors_for_topic(global_topic_counter + 2)
        mini_project_node = {
            "label": f"{phase['label'].split('—')[0].strip()} Mini-Project",
            "description": phase["mini_project"]["title"],
            "metadata": { "duration": "1 Week", "type": "miniproject" },
            "projectData": {
                "overview": phase["mini_project"]["overview"],
                "requirements": phase["mini_project"]["requirements"],
                "deliverables": phase["mini_project"]["deliverables"],
                "mentorIds": [m["id"] for m in mp_mentors]
            }
        }
        phase_node["children"].append(mini_project_node)

        root["children"].append(phase_node)

    # Capstone Project (Phase 4)
    capstone_mentors = MENTORS[:3]
    capstone_node = {
        "label": "Phase 4: Capstone Project",
        "description": "Build a full-scale Security Program.",
        "metadata": { "duration": "4 Weeks", "type": "project" },
        "children": [
            {
                "label": "Project Overview",
                "description": "Scope, Architecture, and Requirements.",
                "metadata": { "duration": "Day 1", "type": "project" },
                "content": "<h1>Capstone: Enterprise Security Program</h1><p>You will design and implement a comprehensive security program for a fictional enterprise, covering all domains from governance to technical controls.</p>"
            },
            {
                "label": "Project Phases & Tasks",
                "description": "Agile Sprints and Milestones.",
                "metadata": { "duration": "3 Weeks", "type": "project" },
                "content": "<h1>Sprint Plan</h1><h2>Sprint 1: Policy & Architecture</h2><ul><li>Define Security Policies</li><li>Design Network Architecture</li></ul><h2>Sprint 2: Implementation</h2><ul><li>Deploy SIEM</li><li>Harden Systems</li></ul>"
            },
            {
                "label": "Final Deliverables",
                "description": "Submission and Review Checklist.",
                "metadata": { "duration": "Final Week", "type": "project" },
                "projectData": {
                    "overview": "Submit your final capstone project for review.",
                    "requirements": ["Security Policy Documents", "Network Diagrams", "Vulnerability Assessment Report", "Incident Response Plan"],
                    "deliverables": ["GitHub Repository (IaC/Scripts)", "PDF Documentation", "Video Presentation"],
                    "mentorIds": [m["id"] for m in capstone_mentors]
                }
            }
        ]
    }
    root["children"].append(capstone_node)

    return root

if __name__ == "__main__":
    roadmap_json = generate_roadmap()
    with open("demo_cybersecurity_roadmap.json", "w", encoding="utf-8") as f:
        json.dump(roadmap_json, f, indent=2)
    print("Successfully generated demo_cybersecurity_roadmap.json")

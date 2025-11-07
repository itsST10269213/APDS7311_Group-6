🌍 International Payments System

The International Payments System is a secure full-stack web application built with React (frontend) and Node.js with Express (backend). The system allows customers to submit international payment requests through trusted systems such as SWIFT, Mastercard, and VISA, while administrators can review, approve, or reject these requests.

The project demonstrates strong software engineering principles, focusing on DevSecOps, authentication security, input validation, and continuous integration through automated pipelines.

🧰 Technologies Used

Frontend: React, Axios, CSS

Backend: Node.js, Express, Mongoose
Database: MongoDB
Authentication: bcrypt, JWT
Validation: validator.js, Regex
CI/CD: GitHub Actions, SonarCloud
Security: npm audit, express-brute


🚀 Key Features

Authentication

Static login system with no registration feature.

Passwords are securely hashed and salted using bcrypt.

JWT authentication implemented with role-based access control and token expiry.

Payment Management

Customers can create and submit payment posts.

Admins can view all posts and approve or reject them.

Real-time updates ensure both portals reflect changes immediately.

Security

Inputs are validated using Regex patterns.

Sanitization is done through validator.escape() to prevent malicious input or attacks.

All routes are protected through middleware to prevent unauthorized access.

DevSecOps Pipeline

Configured GitHub Actions workflow under .github/workflows/security.yml.

Includes SonarCloud static code analysis for code smells, hotspots, and maintainability.

Performs dependency scanning using npm audit.

Runs API route validation and optional security testing jobs.

⚙️ How to Run the Project

Open the backend folder.

Run npm install to install dependencies.

Run npm run dev to launch the backend server 
.

Open the frontend folder.

Run npm install to install frontend dependencies.

Run npm start to launch the React frontend
.

Once both servers are running, the application can be accessed in a browser

🧪 Security and Validation

Static Login and Authentication

Testing Users:

> Customer: Name: John Doe, Account Number: 12345678, Password: Password123

> Admin: Name: Matthew Bishop, Account Number: 23456789, Password: Password234

Users can only log in using predefined credentials.

Tokens are verified with each request to ensure session validity.

Input Validation

All input fields are whitelisted with Regex patterns.

Validation and sanitization help prevent XSS and SQL injection attacks.

Password Security

Passwords hashed and salted using bcrypt.

JWT tokens include user roles and an expiry time to limit unauthorized reuse.

🔒 DevSecOps and SonarCloud Integration

A DevSecOps pipeline is implemented through GitHub Actions. The workflow runs automatically on every code push and includes:

SonarCloud analysis for identifying code smells, hotspots, and maintainability issues.

npm audit for scanning vulnerabilities in dependencies.

Optional route and endpoint testing to verify API stability.

This ensures continuous integration, code quality monitoring, and proactive vulnerability detection.

SonarCloud Report:
<img width="940" height="468" alt="image" src="https://github.com/user-attachments/assets/9b8f38f2-a831-4e4a-9ee5-fd137ed24230" />

<img width="940" height="391" alt="image" src="https://github.com/user-attachments/assets/2085ef9f-5ed4-4b04-bf6a-7a50878c1a65" />


🧠 Additional Research and Enhancements

Payment options such as SWIFT, Mastercard, and VISA were chosen after research into the most commonly used global payment systems.

Implemented JWT token expiry and secure headers for added protection.

Integrated DevSecOps practices using automated workflows and static analysis tools for better software delivery assurance.

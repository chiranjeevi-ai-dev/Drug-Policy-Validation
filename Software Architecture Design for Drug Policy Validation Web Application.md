# Software Architecture Design for Drug Policy Validation Web Application

## 1. Introduction

This document outlines the proposed software architecture and technology stack for the **Drug Policy Validation Web Application**, based on the requirements specified in the Software Requirements Specification (SRS) document. The goal is to create a robust, scalable, and maintainable system that meets all functional and non-functional requirements.

## 2. Architectural Overview

The application will adhere to a **Client-Server Architecture**, separating the user interface (frontend) from the business logic and data management (backend and database). This approach ensures modularity, scalability, and ease of maintenance.

### 2.1 High-Level Architecture Diagram

```mermaid
graph TD
    A[User Browser] -->|HTTP/HTTPS| B(Frontend: React Application)
    B -->|API Calls (REST)| C(Backend: Flask API)
    C -->|Database Queries| D[Database: PostgreSQL]
    D -->|Data| C
    C -->|API Responses| B
    B -->|Render UI| A
```

## 3. Technology Stack Selection

Based on the SRS and common industry practices, the following technology stack has been selected:

### 3.1 Frontend

*   **Framework:** React.js
    *   **Reasoning:** React is a popular JavaScript library for building user interfaces, known for its component-based architecture, virtual DOM for efficient updates, and a strong community. It aligns with the SRS's mention of JavaScript/React for the frontend and supports the creation of a responsive and interactive user interface for both desktop and tablet use.
*   **Styling:** CSS3 with a preprocessor like Sass or a CSS-in-JS library (e.g., Styled Components)
    *   **Reasoning:** Provides modern styling capabilities and improves maintainability of stylesheets.
*   **Build Tool:** Webpack / Vite
    *   **Reasoning:** Standard tools for bundling JavaScript applications, optimizing assets, and enabling development features like hot module replacement.

### 3.2 Backend

*   **Framework:** Flask (Python)
    *   **Reasoning:** Flask is a lightweight and flexible Python web framework. It is well-suited for building RESTful APIs, which will serve as the communication layer between the frontend and the database. Python's ecosystem offers excellent libraries for data processing and validation, which are crucial for the drug policy validation logic. The SRS explicitly mentions Python Flask as an option.
*   **API Design:** RESTful API
    *   **Reasoning:** A standard, stateless approach for building web services, ensuring clear communication protocols and scalability.
*   **Authentication (for Admin Dashboard):** JWT (JSON Web Tokens) or Session-based authentication
    *   **Reasoning:** While the public submission form does not require login, the admin dashboard will need secure access. JWTs provide a stateless authentication mechanism suitable for APIs.

### 3.3 Database

*   **Database System:** PostgreSQL
    *   **Reasoning:** PostgreSQL is a powerful, open-source object-relational database system known for its reliability, feature robustness, and performance. It supports complex queries and ensures data integrity, making it an excellent choice for storing drug policy records and submission data. It is also explicitly mentioned as an option in the SRS.
*   **ORM (Object-Relational Mapper):** SQLAlchemy
    *   **Reasoning:** SQLAlchemy is a comprehensive and flexible ORM for Python, allowing developers to interact with the database using Python objects instead of raw SQL, improving development speed and reducing errors.

### 3.4 Deployment Environment

*   **Cloud Provider:** (To be determined, but considerations include AWS, Google Cloud, or Azure)
    *   **Reasoning:** Provides scalability, reliability, and security features required for a production application. The SRS mentions hosting on a secure cloud server or hospital’s intranet.
*   **Containerization:** Docker
    *   **Reasoning:** Docker will be used to containerize the frontend and backend applications, ensuring consistent environments across development, testing, and production. This simplifies deployment and management.

## 4. Module Breakdown

Based on the SRS, the application will be structured into the following key modules:

1.  **Drug Submission Module:** Handles user input for drug details and file uploads. Communicates with the Backend API to initiate validation.
2.  **Validation Module (Backend):** Core logic for comparing submitted drug data against the `hospital_policy` database table. Returns a validation result and explanation.
3.  **Dashboard Module (Frontend & Backend):** Provides the administrative interface for managing drug policies, viewing submission history, and generating reports. Requires authenticated access.
4.  **Reporting Module (Backend):** Generates statistical summaries and allows data export (CSV/PDF) for administrators.

## 5. Data Flow and Interactions

1.  **User Interaction:** A user (Drug Supplier or internal staff) accesses the web application via their browser.
2.  **Drug Data Entry/Upload:** The user fills out a form or uploads a file on the React frontend.
3.  **API Request:** The frontend sends a POST request to the Flask backend API with the drug details.
4.  **Backend Processing:** The Flask application receives the request, processes the data, and uses SQLAlchemy to query the PostgreSQL database (`hospital_policy` table) for validation.
5.  **Validation Logic:** The backend applies the validation rules (exact match, partial match for composition if implemented) against the policy data.
6.  **Result Generation:** The backend generates a validation result ("Yes", "No", "Partially Matches") along with a reason.
7.  **Submission Logging:** The backend records the submission details and result in the `drug_submissions` table.
8.  **API Response:** The Flask backend sends the validation result back to the React frontend.
9.  **Result Display:** The React frontend displays the result to the user instantly.
10. **Admin Dashboard Access:** Hospital Administrators access a separate section of the React application, which makes authenticated API calls to the Flask backend for policy management, submission monitoring, and report generation.

## 6. Database Schema Refinement

Building upon the simplified schema in the SRS, here's a more detailed look:

### `hospital_policy` Table

| Column Name   | Data Type    | Constraints         | Description                                     |
| :------------ | :----------- | :------------------ | :---------------------------------------------- |
| `id`          | `SERIAL`     | `PRIMARY KEY`       | Unique identifier for each policy entry         |
| `drug_name`   | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Official name of the drug                       |
| `generic_name`| `VARCHAR(255)` | `NULLABLE`          | Generic name of the drug                        |
| `composition` | `TEXT`       | `NOT NULL`          | Chemical composition or active ingredients      |
| `category`    | `VARCHAR(100)` | `NULLABLE`          | Therapeutic category (e.g., Analgesic)          |
| `approved`    | `BOOLEAN`    | `NOT NULL`          | Indicates if the drug is approved (`TRUE`/`FALSE`) |
| `created_at`  | `TIMESTAMP`  | `DEFAULT NOW()`     | Timestamp of policy creation                    |
| `updated_at`  | `TIMESTAMP`  | `DEFAULT NOW()`     | Timestamp of last policy update                 |

### `drug_submissions` Table

| Column Name      | Data Type    | Constraints         | Description                                     |
| :--------------- | :----------- | :------------------ | :---------------------------------------------- |
| `id`             | `SERIAL`     | `PRIMARY KEY`       | Unique identifier for each submission           |
| `drug_name`      | `VARCHAR(255)` | `NOT NULL`          | Name of the submitted drug                      |
| `generic_name`   | `VARCHAR(255)` | `NULLABLE`          | Generic name from submission                    |
| `composition`    | `TEXT`       | `NOT NULL`          | Composition from submission                     |
| `manufacturer`   | `VARCHAR(255)` | `NULLABLE`          | Manufacturer from submission                    |
| `category`       | `VARCHAR(100)` | `NULLABLE`          | Category from submission                        |
| `description`    | `TEXT`       | `NULLABLE`          | Optional description from submission            |
| `file_path`      | `VARCHAR(255)` | `NULLABLE`          | Path to uploaded supporting document (if any)   |
| `date_submitted` | `TIMESTAMP`  | `DEFAULT NOW()`     | Timestamp of submission                         |
| `result`         | `VARCHAR(50)`  | `NOT NULL`          | Validation result ("Yes", "No", "Partially Matches") |
| `remarks`        | `TEXT`       | `NULLABLE`          | Explanation for the validation result           |

## 7. Non-Functional Considerations

*   **Performance:** Flask and PostgreSQL are highly performant. Database indexing on `drug_name` and `composition` in `hospital_policy` will ensure validation queries are fast (<2s). Frontend optimizations (e.g., lazy loading, code splitting) will ensure a snappy UI.
*   **Scalability:** The client-server architecture with Docker containerization allows for easy scaling of both frontend and backend services independently.
*   **Security:** Input sanitization will be implemented on the backend to prevent SQL injection. File uploads will be validated for type and size, and stored securely outside the web root. HTTPS will be enforced for all communication.
*   **Usability:** React's component-based approach facilitates building a clean, responsive, and intuitive user interface as required.
*   **Maintainability:** Clear separation of concerns, use of established frameworks, ORM, and containerization will contribute to a highly maintainable codebase.

## 8. Conclusion

This architecture design provides a solid foundation for developing the Drug Policy Validation Web Application. The chosen technologies are modern, robust, and well-suited to meet the specified functional and non-functional requirements, ensuring a successful implementation.

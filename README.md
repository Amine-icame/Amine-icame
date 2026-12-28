<a href="https://amine-portfolio-nu-lovat.vercel.app/en#gh-dark-mode-only"><img src="assets/hero-dark.webp" width="100%" alt="Amine Içame, written with source code from the projects below. The view dives into the letters until a line of Spring Security becomes readable, then the characters scatter and form the name again."></a><a href="https://amine-portfolio-nu-lovat.vercel.app/en#gh-light-mode-only"><img src="assets/hero-light.webp" width="100%" alt="Amine Içame, written with source code from the projects below. The view dives into the letters until a line of Spring Security becomes readable, then the characters scatter and form the name again."></a>

**Full stack engineer, Java/Spring and React.** I build secure APIs and the real-time interfaces on top of them. Based in Rabat, Morocco, and open to new work.

**[See my portfolio](https://amine-portfolio-nu-lovat.vercel.app/en)** · [En français](https://amine-portfolio-nu-lovat.vercel.app) · [LinkedIn](https://www.linkedin.com/in/amine_icame)

Every image on this page is made of real lines from the project it shows.

## E-Bank

<a href="https://github.com/Amine-icame/Ebank-App#gh-dark-mode-only"><img src="assets/ebank-dark.webp" width="100%" alt="A transfer drawn in source code: the debit is rolled back when the credit fails, then both are committed."></a><a href="https://github.com/Amine-icame/Ebank-App#gh-light-mode-only"><img src="assets/ebank-light.webp" width="100%" alt="A transfer drawn in source code: the debit is rolled back when the credit fails, then both are committed."></a>

An online bank where a transfer happens completely or not at all, and customers can only ever read their own accounts. Spring Boot, Spring Security, React.

[The transfer](https://github.com/Amine-icame/ebank-app/blob/ed8a033d430b17a15fa3d0625c9dcfa057683aa5/ebank-backend/src/main/java/ma/emi/ebank_backend/services/BankAccountServiceImpl.java#L147-L152) · [The JWT filter](https://github.com/Amine-icame/ebank-app/blob/ed8a033d430b17a15fa3d0625c9dcfa057683aa5/ebank-backend/src/main/java/ma/emi/ebank_backend/security/filters/JwtAuthorizationFilter.java#L48-L64) · [Who can see an account](https://github.com/Amine-icame/ebank-app/blob/ed8a033d430b17a15fa3d0625c9dcfa057683aa5/ebank-backend/src/main/java/ma/emi/ebank_backend/web/BankAccountRestController.java#L69-L76) · [Repository](https://github.com/Amine-icame/Ebank-App)

## Shop microservices

<a href="https://github.com/Amine-icame/microservice-commandes#gh-dark-mode-only"><img src="assets/breaker-dark.webp" width="100%" alt="A circuit drawn in source code: the switch opens when the product service fails, and closes when it recovers."></a><a href="https://github.com/Amine-icame/microservice-commandes#gh-light-mode-only"><img src="assets/breaker-light.webp" width="100%" alt="A circuit drawn in source code: the switch opens when the product service fails, and closes when it recovers."></a>

When the product service slows down, the circuit opens and orders keep getting an answer. Spring Cloud Gateway, Eureka, Resilience4j.

[The circuit breaker](https://github.com/Amine-icame/microservice-commandes/blob/246a6492996edd84c758850a9b8ba5ed95fd23d0/microservice-commandes/src/main/java/com/ms/microservice_commandes/service/CommandeService.java#L79-L110) · [Repository](https://github.com/Amine-icame/microservice-commandes)

## Delivery platform

<a href="https://github.com/Amine-icame/delivery-microservices-pfa#gh-dark-mode-only"><img src="assets/delivery-dark.webp" width="100%" alt="A request trace drawn in source code, crossing the gateway, identity, customer, product, order and delivery services."></a><a href="https://github.com/Amine-icame/delivery-microservices-pfa#gh-light-mode-only"><img src="assets/delivery-light.webp" width="100%" alt="A request trace drawn in source code, crossing the gateway, identity, customer, product, order and delivery services."></a>

Eight Spring services and a React front end that start with one command. Zipkin follows each request from the gateway to the last service.

[Repository](https://github.com/Amine-icame/delivery-microservices-pfa)

## AI-Rad Expert

<a href="https://github.com/Amine-icame/Projet_Pneumonie_IA#gh-dark-mode-only"><img src="assets/xray-dark.webp" width="100%" alt="A pair of lungs drawn in source code. A scan passes over them and marks one area."></a><a href="https://github.com/Amine-icame/Projet_Pneumonie_IA#gh-light-mode-only"><img src="assets/xray-light.webp" width="100%" alt="A pair of lungs drawn in source code. A scan passes over them and marks one area."></a>

Finds pneumonia on chest X-rays with 99% recall and 89% accuracy, shows where the model looked, and drafts the report. PyTorch, DenseNet121, Grad-CAM++. Built with Salma Benomar.

[Repository](https://github.com/Amine-icame/Projet_Pneumonie_IA)

## In production

This code belongs to clients, so I can describe it but not show it.

- **Isoveille**, regulatory compliance SaaS. I built the entire front end: more than ten modules, access rights per module, typed forms. React, TanStack Query, Zod.
- **Teal Technology Services**, real-time AI chat. Answers stream token by token through a Next.js proxy that keeps the back end hidden.

## What I work with

| | |
|---|---|
| **Interface** | React, Next.js, TypeScript, TanStack Query |
| **API** | Spring Boot, REST, OpenAPI, Server-Sent Events |
| **Security** | Spring Security, JWT, role-based access |
| **Services** | Spring Cloud, Resilience4j, Docker, Zipkin |
| **Data** | PostgreSQL, MySQL, Oracle, SQL Server |

<sub>[How the films are made](studio/engine.js)</sub>

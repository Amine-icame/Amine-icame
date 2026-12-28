<picture><source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.webp"><img src="assets/hero-light.webp" width="100%" alt="Amine Içame, full stack engineer. Five acrylic plates, from PostgreSQL to React, open up while a request travels down through them and back."></picture>

I build secure Java/Spring APIs and the real-time React interfaces on top of them. Based in Rabat, Morocco, and open to new work.

[LinkedIn](https://www.linkedin.com/in/amine_icame)

## Selected work

<table><tr>
<td width="50%" valign="top">

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/isoveille-dark.webp"><img src="assets/isoveille-light.webp" width="100%" alt="A 5 by 5 risk matrix in coloured acrylic: red columns shrink to green as actions close."></picture>

### Isoveille

Risk and compliance SaaS. I built the entire front end: 10+ modules, per-module access rights, typed forms.

`React` `TanStack Query` `Zod`

Client project, private code

</td>
<td width="50%" valign="top">

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/chat-dark.webp"><img src="assets/chat-light.webp" width="100%" alt="Acrylic tokens landing one after another on a blue screen."></picture>

### Real-time AI chat

Answers streamed token by token, behind a Next.js proxy that keeps the back end hidden.

`Next.js` `SSE` `JWT`

Teal Technology Services, private code

</td>
</tr></table>

<table><tr>
<td width="50%" valign="top">

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/ebank-dark.webp"><img src="assets/ebank-light.webp" width="100%" alt="Two slabs travel together through a green gate, from one account to the other."></picture>

### E-Bank

Transfers are all or nothing, and customers can only ever read their own accounts.

`Spring Security` `JWT` `React`

[Read the code](https://github.com/Amine-icame/Ebank-App)

</td>
<td width="50%" valign="top">

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/breaker-dark.webp"><img src="assets/breaker-light.webp" width="100%" alt="Two services turn red, a barrier drops, and requests come back with a fallback answer."></picture>

### Circuit breaker

When the product service slows down, the circuit opens and the shop keeps answering.

`Spring Cloud` `Resilience4j`

[Read the code](https://github.com/Amine-icame/microservice-commandes)

</td>
</tr></table>

<table><tr>
<td width="50%" valign="top">

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/delivery-dark.webp"><img src="assets/delivery-light.webp" width="100%" alt="A white light hops across eight services, lighting each one in turn."></picture>

### Delivery platform

Eight services, one database per business domain. Every request can be followed in Zipkin.

`Spring Cloud` `PostgreSQL` `Docker`

[Read the code](https://github.com/Amine-icame/delivery-microservices-pfa)

</td>
<td width="50%" valign="top">

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/xray-dark.webp"><img src="assets/xray-light.webp" width="100%" alt="A sheet of light sweeps through glass slices and leaves a red mark on a drawing of lungs."></picture>

### AI-Rad Expert

Finds pneumonia on chest X-rays with 99% recall (89% accuracy), then shows where the model looked.

`PyTorch` `DenseNet121` `Grad-CAM++`

[Read the code](https://github.com/Amine-icame/Projet_Pneumonie_IA)

</td>
</tr></table>

## Straight to the interesting lines

- [A transfer that cannot half-happen](https://github.com/Amine-icame/ebank-app/blob/7f79033cf388437eb59625a04fd5f377ffc86a1e/ebank-backend/src/main/java/ma/emi/ebank_backend/services/BankAccountServiceImpl.java#L147-L152): one transaction around the debit and the credit.
- [A JWT filter written by hand](https://github.com/Amine-icame/ebank-app/blob/7f79033cf388437eb59625a04fd5f377ffc86a1e/ebank-backend/src/main/java/ma/emi/ebank_backend/security/filters/JwtAuthorizationFilter.java#L47-L64): checks the signature, then rebuilds the roles.
- [Customers who only see their own accounts](https://github.com/Amine-icame/ebank-app/blob/7f79033cf388437eb59625a04fd5f377ffc86a1e/ebank-backend/src/main/java/ma/emi/ebank_backend/web/BankAccountRestController.java#L69-L76): identity comes from the token, never from the request.
- [A call protected by a circuit breaker](https://github.com/Amine-icame/microservice-commandes/blob/246a6492996edd84c758850a9b8ba5ed95fd23d0/microservice-commandes/src/main/java/com/ms/microservice_commandes/service/CommandeService.java#L79-L110): slow service in, fallback answer out.

## The stack, top to bottom

| Layer | What I use |
|---|---|
| Interface | React, Next.js, TypeScript, TanStack Query, Recharts |
| API | Spring Boot, REST, OpenAPI, Server-Sent Events |
| Security | Spring Security, JWT, role-based access |
| Services | Spring Cloud, Resilience4j, Docker, Zipkin |
| Data | PostgreSQL, MySQL, Oracle, SQL Server |

<sub>The films on this page come from a small WebGL ray tracer made for it. [See how it works](studio/engine.js).</sub>

package com.creditcard;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.creditcard.util.CardNumberValidator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:credit-card-test;DB_CLOSE_DELAY=-1;MODE=PostgreSQL",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "application.security.jwt-secret-base64=MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTIzNDU2Nzg5MDE=",
        "application.security.identity-hash-secret-base64=YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXowMTIzNDU2Nzg=",
        "application.admin.email=admin@example.com",
        "application.admin.password=AdminPass@12345",
        "application.admin.full-name=Test Admin"
})
@AutoConfigureMockMvc
class ApplicationFlowIntegrationTest {
    private final CardNumberValidator cardNumberValidator = new CardNumberValidator();

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void customerCanRegisterApplyAndSetPinWithoutLeakingSecretsLater() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName":"Test Customer",
                                  "email":"customer@example.com",
                                  "password":"Password@123",
                                  "confirmPassword":"Password@123"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("CUSTOMER"));

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"customer@example.com","password":"Password@123"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode login = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String accessToken = login.get("accessToken").asText();
        String refreshToken = login.get("refreshToken").asText();

        mockMvc.perform(post("/api/v1/customers/profile")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "phone":"9876543210",
                                  "employerName":"Example Corp",
                                  "employmentType":"SALARIED",
                                  "annualSalary":240000,
                                  "salaryCurrency":"USD",
                                  "existingCardCount":1,
                                  "docType":"PAN",
                                  "docNumber":"ABCDE1234F"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.docNumberMasked").value("ABCDE****F"));

        MvcResult applicationResult = mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "employerName":"Example Corp",
                                  "employmentType":"SALARIED",
                                  "annualSalary":240000,
                                  "salaryCurrency":"USD",
                                  "existingCardCount":1,
                                  "docType":"PAN",
                                  "docNumber":"ABCDE1234F"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.creditScore").value(500))
                .andExpect(jsonPath("$.card.defaultPin").isNotEmpty())
                .andReturn();
        JsonNode application = objectMapper.readTree(applicationResult.getResponse().getContentAsString());
        String cardNumber = application.path("card").path("cardNumber").asText();
        org.junit.jupiter.api.Assertions.assertTrue(cardNumberValidator.isValid(cardNumber));
        org.junit.jupiter.api.Assertions.assertTrue(cardNumber.startsWith("999999"));
        String defaultPin = application.path("card").path("defaultPin").asText();
        long cardId = application.path("card").path("cardId").asLong();
        long applicationId = application.path("applicationId").asLong();

        mockMvc.perform(post("/api/v1/cards/change-pin")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new PinChangePayload(
                                cardNumber.substring(0, 15) + (cardNumber.charAt(15) == '0' ? "1" : "0"),
                                defaultPin, "ABCDE1234F", "7391", "7391"))))
                .andExpect(status().isUnprocessableEntity());

        mockMvc.perform(get("/api/v1/applications/{applicationId}", applicationId)
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.card.cardNumberMasked").isNotEmpty())
                .andExpect(jsonPath("$.card.cardNumber").doesNotExist())
                .andExpect(jsonPath("$.card.defaultPin").doesNotExist());

        mockMvc.perform(get("/api/v1/cards/{cardId}", cardId)
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cardNumberMasked").isNotEmpty())
                .andExpect(jsonPath("$.cardNumber").doesNotExist())
                .andExpect(jsonPath("$.defaultPin").doesNotExist());

        mockMvc.perform(post("/api/v1/cards/change-pin")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new PinChangePayload(
                                cardNumber, defaultPin, "ABCDE1234F", "7391", "7391"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.isPinChanged").value(true));

        MvcResult refreshResult = mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RefreshPayload(refreshToken))))
                .andExpect(status().isOk())
                .andReturn();
        String rotatedToken = objectMapper.readTree(refreshResult.getResponse().getContentAsString())
                .path("refreshToken").asText();
        mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RefreshPayload(refreshToken))))
                .andExpect(status().isUnauthorized());
        org.junit.jupiter.api.Assertions.assertNotEquals(refreshToken, rotatedToken);

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isForbidden());

        MvcResult adminLoginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@example.com","password":"AdminPass@12345"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminLoginResult.getResponse().getContentAsString())
                .path("accessToken").asText();
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCustomers").value(1))
                .andExpect(jsonPath("$.totalApplications").value(1))
                .andExpect(jsonPath("$.totalCardsIssued").value(1));
        mockMvc.perform(get("/api/v1/admin/applications")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("search", Long.toString(applicationId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].applicationId").value(applicationId));
        mockMvc.perform(get("/api/v1/admin/customers")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("search", "customer@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].docNumberMasked").value("ABCDE****F"));
        mockMvc.perform(get("/api/v1/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());
        mockMvc.perform(get("/api/v1/audit-logs/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].action").exists());

        String rejectedEmail = "rejected@example.com";
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegistrationPayload(
                                "Rejected Customer", rejectedEmail, "Password@123"))))
                .andExpect(status().isCreated());
        MvcResult rejectedLogin = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginPayload(rejectedEmail, "Password@123"))))
                .andExpect(status().isOk())
                .andReturn();
        String rejectedToken = objectMapper.readTree(rejectedLogin.getResponse().getContentAsString())
                .path("accessToken").asText();
        mockMvc.perform(post("/api/v1/customers/profile")
                        .header("Authorization", "Bearer " + rejectedToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "phone":"9876543211",
                                  "employerName":"Example Corp",
                                  "employmentType":"SALARIED",
                                  "annualSalary":40000,
                                  "salaryCurrency":"USD",
                                  "existingCardCount":0,
                                  "docType":"PAN",
                                  "docNumber":"FGHIJ5678K"
                                }
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + rejectedToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "employerName":"Example Corp",
                                  "employmentType":"SALARIED",
                                  "annualSalary":40000,
                                  "salaryCurrency":"USD",
                                  "existingCardCount":0,
                                  "docType":"PAN",
                                  "docNumber":"FGHIJ5678K"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("MORE_DOCS_REQUIRED"))
                .andExpect(jsonPath("$.card").doesNotExist());
        mockMvc.perform(get("/api/v1/cards/me")
                        .header("Authorization", "Bearer " + rejectedToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isEmpty());
    }

    private static class PinChangePayload {
        public String cardNumber;
        public String firstTimePin;
        public String docNumber;
        public String newPin;
        public String confirmPin;

        PinChangePayload(String cardNumber, String firstTimePin, String docNumber, String newPin, String confirmPin) {
            this.cardNumber = cardNumber;
            this.firstTimePin = firstTimePin;
            this.docNumber = docNumber;
            this.newPin = newPin;
            this.confirmPin = confirmPin;
        }
    }

    private static class RefreshPayload {
        public String refreshToken;

        RefreshPayload(String refreshToken) {
            this.refreshToken = refreshToken;
        }
    }

    private static class RegistrationPayload {
        public String fullName;
        public String email;
        public String password;
        public String confirmPassword;

        RegistrationPayload(String fullName, String email, String password) {
            this.fullName = fullName;
            this.email = email;
            this.password = password;
            this.confirmPassword = password;
        }
    }

    private static class LoginPayload {
        public String email;
        public String password;

        LoginPayload(String email, String password) {
            this.email = email;
            this.password = password;
        }
    }
}

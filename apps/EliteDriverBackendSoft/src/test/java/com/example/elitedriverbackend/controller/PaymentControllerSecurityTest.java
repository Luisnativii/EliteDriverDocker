package com.example.elitedriverbackend.controller;

import com.example.elitedriverbackend.config.SecurityConfig;
import com.example.elitedriverbackend.security.JwtAuthenticationFilter;
import com.example.elitedriverbackend.security.JwtService;
import com.example.elitedriverbackend.services.PaymentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.anyOf;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PaymentController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost")
class PaymentControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PaymentService paymentService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void availabilityIsPublicWithoutAuthorizationHeader() throws Exception {
        when(paymentService.getAvailability()).thenReturn(
                new PaymentService.PaymentAvailabilityDTO(
                        false,
                        "wompi",
                        "Los pagos con Wompi aún no están configurados en el servidor."
                )
        );

        mockMvc.perform(get("/api/payments/availability"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false))
                .andExpect(jsonPath("$.provider").value("wompi"))
                .andExpect(jsonPath("$.reason").value("Los pagos con Wompi aún no están configurados en el servidor."));
    }

    @Test
    void protectedEndpointRejectsAnonymousRequests() throws Exception {
        mockMvc.perform(get("/api/reservations"))
                .andExpect(status().is(anyOf(is(401), is(403))));
    }
}

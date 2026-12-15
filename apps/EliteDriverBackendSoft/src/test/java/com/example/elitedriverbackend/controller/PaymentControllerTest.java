package com.example.elitedriverbackend.controller;

import com.example.elitedriverbackend.config.WompiProperties;
import com.example.elitedriverbackend.repositories.ReservationRepository;
import com.example.elitedriverbackend.services.PaymentService;
import com.example.elitedriverbackend.services.VehicleAvailabilityService;
import com.example.elitedriverbackend.services.WompiClient;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.client.RestClient;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PaymentControllerTest {

    private record Fixture(MockMvc mockMvc, RestClient restClient) {}

    private Fixture fixtureWith(boolean enabled, String appId, String secret) {
        WompiProperties properties = new WompiProperties();
        properties.setEnabled(enabled);
        properties.setAppId(appId);
        properties.setApiSecret(secret);
        RestClient restClient = mock(RestClient.class);
        WompiClient wompiClient = new WompiClient(properties, restClient);
        PaymentService paymentService = new PaymentService(
                mock(ReservationRepository.class),
                wompiClient,
                properties,
                new ObjectMapper(),
                mock(VehicleAvailabilityService.class)
        );
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new PaymentController(paymentService)).build();
        return new Fixture(mockMvc, restClient);
    }

    @Test
    void availabilityReturnsOkWithoutAuthWhenWompiIsDisabled() throws Exception {
        var fixture = fixtureWith(false, "app-id", "secret");

        fixture.mockMvc().perform(get("/api/payments/availability"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false))
                .andExpect(jsonPath("$.provider").value("wompi"))
                .andExpect(jsonPath("$.reason").isString());

        verifyNoInteractions(fixture.restClient());
    }

    @Test
    void availabilityReturnsFalseWhenAppIdIsBlank() throws Exception {
        var fixture = fixtureWith(true, " ", "secret");

        fixture.mockMvc().perform(get("/api/payments/availability"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false))
                .andExpect(jsonPath("$.provider").value("wompi"))
                .andExpect(jsonPath("$.reason").isString());

        verifyNoInteractions(fixture.restClient());
    }

    @Test
    void availabilityReturnsFalseWhenApiSecretIsBlank() throws Exception {
        var fixture = fixtureWith(true, "app-id", "");

        fixture.mockMvc().perform(get("/api/payments/availability"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false))
                .andExpect(jsonPath("$.provider").value("wompi"))
                .andExpect(jsonPath("$.reason").isString());

        verifyNoInteractions(fixture.restClient());
    }

    @Test
    void availabilityReturnsTrueWhenEnabledAndConfiguredWithoutCallingWompi() throws Exception {
        var fixture = fixtureWith(true, "app-id", "secret");

        fixture.mockMvc().perform(get("/api/payments/availability"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.provider").value("wompi"))
                .andExpect(jsonPath("$.reason").value(nullValue()));

        verifyNoInteractions(fixture.restClient());
    }
}

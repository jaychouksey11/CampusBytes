package com.bitsproject.foodiesapi.io;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class OrderRequest {

    private List<OrderItem> orderedItems;
    private String enrollmentNumber;
    private double amount;
    private String email;
    private String phoneNumber;
    private String orderStatus;

}

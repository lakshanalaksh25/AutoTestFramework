package com.framework.runner;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.framework.model.TestDefinition;
import io.restassured.RestAssured;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import java.io.File;
import java.io.IOException;

public class TestExecutor {
    
    public static void main(String[] args) {
        if (args.length == 0) {
            System.err.println("Usage: java -jar app.jar <path-to-test-json>");
            System.exit(1);
        }
        
        String filePath = args[0];
        ObjectMapper mapper = new ObjectMapper();
        
        try {
            TestDefinition testDef = mapper.readValue(new File(filePath), TestDefinition.class);
            executeTest(testDef);
        } catch (IOException e) {
            System.err.println("Error reading test definition: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        } catch (Exception e) {
            System.err.println("TEST FAILED: " + e.getMessage());
            System.exit(1);
        }
    }
    
    private static void executeTest(TestDefinition test) {
        System.out.println("Starting Test: " + test.getTestName());
        System.out.println("Endpoint: " + test.getEndpoint());
        System.out.println("Method: " + test.getMethod());
        
        RequestSpecification request = RestAssured.given();
        Response response = null;
        
        switch (test.getMethod().toUpperCase()) {
            case "GET":
                response = request.get(test.getEndpoint());
                break;
            case "POST":
                response = request.post(test.getEndpoint());
                break;
            case "PUT":
                response = request.put(test.getEndpoint());
                break;
            case "DELETE":
                response = request.delete(test.getEndpoint());
                break;
            default:
                throw new IllegalArgumentException("Unsupported method: " + test.getMethod());
        }
        
        int statusCode = response.getStatusCode();
        System.out.println("Response Status Code: " + statusCode);
        
        // Simple assertion logic based on description or convention
        boolean success = false;
        if (test.getDescription().contains("returns 200") && statusCode == 200) {
            success = true;
        } else if (test.getDescription().contains("returns 500") && statusCode == 500) {
            success = true;
        } else if (statusCode >= 200 && statusCode < 300) {
            success = true;
        }
        
        if (success) {
            System.out.println("TEST PASSED");
        } else {
            System.err.println("TEST FAILED: Unexpected status code " + statusCode);
            System.exit(1);
        }
    }
}

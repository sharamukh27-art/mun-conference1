#!/usr/bin/env python3
"""
Backend API Test Suite for MUN Conference Registration System
Tests all CRUD operations for /api/registrations endpoint
"""

import requests
import json
import sys
from typing import Dict, Any

# Base URL from environment
BASE_URL = "https://delegate-nexus.preview.emergentagent.com/api/registrations"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_test(message: str):
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}TEST: {message}{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}")

def print_success(message: str):
    print(f"{Colors.GREEN}✅ SUCCESS: {message}{Colors.END}")

def print_error(message: str):
    print(f"{Colors.RED}❌ FAILED: {message}{Colors.END}")

def print_info(message: str):
    print(f"{Colors.YELLOW}ℹ️  INFO: {message}{Colors.END}")

# Test data
test_registration_1 = {
    "name": "Priya Sharma",
    "email": "priya.sharma@university.edu",
    "phone": "+91-9876543210",
    "city": "Mumbai",
    "college": "St. Xavier's College",
    "course": "Political Science",
    "year": "3rd Year",
    "experience": "Participated in 3 MUNs, won Best Delegate at NMUN 2024",
    "committee1": "UNSC",
    "country": "India",
    "linkedin": "https://linkedin.com/in/priyasharma",
    "requirements": "Vegetarian meals required"
}

test_registration_2 = {
    "name": "Arjun Mehta",
    "email": "arjun.mehta@college.ac.in",
    "phone": "+91-9123456789",
    "city": "Delhi",
    "college": "Delhi University",
    "course": "International Relations",
    "year": "2nd Year",
    "experience": "First time MUN participant, excited to learn",
    "committee1": "UNHRC",
    "country": "Brazil",
    "linkedin": "https://linkedin.com/in/arjunmehta",
    "requirements": "None"
}

test_registration_3 = {
    "name": "Sneha Patel",
    "email": "sneha.patel@institute.edu",
    "phone": "+91-9988776655",
    "city": "Bangalore",
    "college": "Christ University",
    "course": "Economics",
    "year": "4th Year",
    "experience": "Experienced delegate, chaired 2 committees",
    "committee1": "DISEC",
    "country": "United Kingdom",
    "linkedin": "https://linkedin.com/in/snehapatel",
    "requirements": "Need accommodation assistance"
}

# Store created registration IDs for cleanup
created_ids = []

def test_post_registration():
    """Test POST /api/registrations - Create new registration"""
    print_test("POST /api/registrations - Create New Registration")
    
    try:
        print_info(f"Sending POST request to {BASE_URL}")
        print_info(f"Data: {json.dumps(test_registration_1, indent=2)}")
        
        response = requests.post(BASE_URL, json=test_registration_1, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        # Verify status code
        if response.status_code != 201:
            print_error(f"Expected status 201, got {response.status_code}")
            return None
        
        data = response.json()
        
        # Verify response structure
        if not data.get('success'):
            print_error("Response success field is not true")
            return None
        
        if 'registration' not in data:
            print_error("Response missing 'registration' field")
            return None
        
        registration = data['registration']
        
        # Verify UUID is present
        if 'id' not in registration:
            print_error("Registration missing 'id' field")
            return None
        
        # Verify status defaults to 'pending'
        if registration.get('status') != 'pending':
            print_error(f"Expected status 'pending', got '{registration.get('status')}'")
            return None
        
        # Verify timestamps
        if 'createdAt' not in registration:
            print_error("Registration missing 'createdAt' field")
            return None
        
        if 'updatedAt' not in registration:
            print_error("Registration missing 'updatedAt' field")
            return None
        
        # Verify all input fields are present
        for key in test_registration_1.keys():
            if key not in registration:
                print_error(f"Registration missing field: {key}")
                return None
        
        registration_id = registration['id']
        created_ids.append(registration_id)
        
        print_success(f"Registration created successfully with ID: {registration_id}")
        print_success(f"Status: {registration['status']}")
        print_success(f"Created at: {registration['createdAt']}")
        
        return registration_id
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return None
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return None

def test_get_registrations_empty():
    """Test GET /api/registrations - Initially empty or with existing data"""
    print_test("GET /api/registrations - Fetch All Registrations (Initial State)")
    
    try:
        print_info(f"Sending GET request to {BASE_URL}")
        
        response = requests.get(BASE_URL, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected status 200, got {response.status_code}")
            return False
        
        data = response.json()
        print_info(f"Response: {json.dumps(data, indent=2)}")
        
        if not data.get('success'):
            print_error("Response success field is not true")
            return False
        
        if 'registrations' not in data:
            print_error("Response missing 'registrations' field")
            return False
        
        registrations = data['registrations']
        print_success(f"Found {len(registrations)} existing registrations")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_get_registrations_with_data():
    """Test GET /api/registrations - Fetch all registrations after creating some"""
    print_test("GET /api/registrations - Fetch All Registrations (With Data)")
    
    try:
        # Create 2 more registrations
        print_info("Creating additional test registrations...")
        
        response2 = requests.post(BASE_URL, json=test_registration_2, timeout=10)
        if response2.status_code == 201:
            reg2_id = response2.json()['registration']['id']
            created_ids.append(reg2_id)
            print_success(f"Created registration 2: {reg2_id}")
        
        response3 = requests.post(BASE_URL, json=test_registration_3, timeout=10)
        if response3.status_code == 201:
            reg3_id = response3.json()['registration']['id']
            created_ids.append(reg3_id)
            print_success(f"Created registration 3: {reg3_id}")
        
        # Now fetch all
        print_info(f"Fetching all registrations from {BASE_URL}")
        response = requests.get(BASE_URL, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        
        if response.status_code != 200:
            print_error(f"Expected status 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        if not data.get('success'):
            print_error("Response success field is not true")
            return False
        
        registrations = data['registrations']
        print_success(f"Successfully fetched {len(registrations)} registrations")
        
        # Verify our created registrations are in the list
        fetched_ids = [r['id'] for r in registrations]
        for created_id in created_ids:
            if created_id in fetched_ids:
                print_success(f"Found created registration: {created_id}")
            else:
                print_error(f"Created registration not found: {created_id}")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_put_update_status(registration_id: str):
    """Test PUT /api/registrations - Update registration status"""
    print_test("PUT /api/registrations - Update Registration Status")
    
    if not registration_id:
        print_error("No registration ID provided for update test")
        return False
    
    try:
        # Test updating to 'approved'
        print_info(f"Updating registration {registration_id} to 'approved'")
        
        update_data = {
            "id": registration_id,
            "status": "approved"
        }
        
        response = requests.put(BASE_URL, json=update_data, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code != 200:
            print_error(f"Expected status 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        if not data.get('success'):
            print_error("Response success field is not true")
            return False
        
        print_success(f"Successfully updated registration to 'approved'")
        
        # Verify the update by fetching
        print_info("Verifying update by fetching all registrations...")
        get_response = requests.get(BASE_URL, timeout=10)
        if get_response.status_code == 200:
            registrations = get_response.json()['registrations']
            updated_reg = next((r for r in registrations if r['id'] == registration_id), None)
            if updated_reg and updated_reg['status'] == 'approved':
                print_success(f"Verified: Status is 'approved'")
            else:
                print_error(f"Verification failed: Status not updated correctly")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_put_update_to_rejected():
    """Test PUT /api/registrations - Update another registration to rejected"""
    print_test("PUT /api/registrations - Update Status to 'rejected'")
    
    if len(created_ids) < 2:
        print_error("Not enough registrations created for this test")
        return False
    
    try:
        registration_id = created_ids[1]
        print_info(f"Updating registration {registration_id} to 'rejected'")
        
        update_data = {
            "id": registration_id,
            "status": "rejected"
        }
        
        response = requests.put(BASE_URL, json=update_data, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code != 200:
            print_error(f"Expected status 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        if not data.get('success'):
            print_error("Response success field is not true")
            return False
        
        print_success(f"Successfully updated registration to 'rejected'")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_put_invalid_id():
    """Test PUT /api/registrations - Update with invalid ID (should return 404)"""
    print_test("PUT /api/registrations - Update with Invalid ID (Error Case)")
    
    try:
        print_info("Attempting to update non-existent registration")
        
        update_data = {
            "id": "non-existent-uuid-12345",
            "status": "approved"
        }
        
        response = requests.put(BASE_URL, json=update_data, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code != 404:
            print_error(f"Expected status 404, got {response.status_code}")
            return False
        
        data = response.json()
        
        if data.get('success') != False:
            print_error("Expected success to be false for 404 error")
            return False
        
        print_success("Correctly returned 404 for non-existent registration")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_put_missing_fields():
    """Test PUT /api/registrations - Update with missing fields (should return 400)"""
    print_test("PUT /api/registrations - Update with Missing Fields (Error Case)")
    
    try:
        print_info("Attempting to update without required fields")
        
        # Missing 'status' field
        update_data = {
            "id": "some-id"
        }
        
        response = requests.put(BASE_URL, json=update_data, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code != 400:
            print_error(f"Expected status 400, got {response.status_code}")
            return False
        
        data = response.json()
        
        if data.get('success') != False:
            print_error("Expected success to be false for 400 error")
            return False
        
        print_success("Correctly returned 400 for missing fields")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_delete_registration():
    """Test DELETE /api/registrations - Delete a registration"""
    print_test("DELETE /api/registrations - Delete Registration")
    
    if len(created_ids) < 3:
        print_error("Not enough registrations created for delete test")
        return False
    
    try:
        registration_id = created_ids[2]
        print_info(f"Deleting registration {registration_id}")
        
        delete_url = f"{BASE_URL}?id={registration_id}"
        print_info(f"DELETE URL: {delete_url}")
        
        response = requests.delete(delete_url, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code != 200:
            print_error(f"Expected status 200, got {response.status_code}")
            return False
        
        data = response.json()
        
        if not data.get('success'):
            print_error("Response success field is not true")
            return False
        
        print_success(f"Successfully deleted registration {registration_id}")
        
        # Verify deletion
        print_info("Verifying deletion by fetching all registrations...")
        get_response = requests.get(BASE_URL, timeout=10)
        if get_response.status_code == 200:
            registrations = get_response.json()['registrations']
            deleted_reg = next((r for r in registrations if r['id'] == registration_id), None)
            if deleted_reg is None:
                print_success("Verified: Registration successfully deleted")
            else:
                print_error("Verification failed: Registration still exists")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_delete_non_existent():
    """Test DELETE /api/registrations - Delete non-existent ID (should return 404)"""
    print_test("DELETE /api/registrations - Delete Non-existent ID (Error Case)")
    
    try:
        print_info("Attempting to delete non-existent registration")
        
        delete_url = f"{BASE_URL}?id=non-existent-uuid-99999"
        
        response = requests.delete(delete_url, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code != 404:
            print_error(f"Expected status 404, got {response.status_code}")
            return False
        
        data = response.json()
        
        if data.get('success') != False:
            print_error("Expected success to be false for 404 error")
            return False
        
        print_success("Correctly returned 404 for non-existent registration")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def test_delete_missing_id():
    """Test DELETE /api/registrations - Delete without ID parameter (should return 400)"""
    print_test("DELETE /api/registrations - Delete without ID Parameter (Error Case)")
    
    try:
        print_info("Attempting to delete without ID parameter")
        
        response = requests.delete(BASE_URL, timeout=10)
        
        print_info(f"Response Status: {response.status_code}")
        print_info(f"Response Body: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code != 400:
            print_error(f"Expected status 400, got {response.status_code}")
            return False
        
        data = response.json()
        
        if data.get('success') != False:
            print_error("Expected success to be false for 400 error")
            return False
        
        print_success("Correctly returned 400 for missing ID parameter")
        
        return True
        
    except requests.exceptions.RequestException as e:
        print_error(f"Request failed: {str(e)}")
        return False
    except Exception as e:
        print_error(f"Unexpected error: {str(e)}")
        return False

def cleanup_test_data():
    """Clean up test registrations"""
    print_test("Cleanup - Removing Test Registrations")
    
    try:
        for reg_id in created_ids:
            try:
                delete_url = f"{BASE_URL}?id={reg_id}"
                response = requests.delete(delete_url, timeout=10)
                if response.status_code == 200:
                    print_success(f"Cleaned up registration: {reg_id}")
                elif response.status_code == 404:
                    print_info(f"Registration already deleted: {reg_id}")
            except Exception as e:
                print_error(f"Failed to cleanup {reg_id}: {str(e)}")
        
        print_success("Cleanup completed")
        
    except Exception as e:
        print_error(f"Cleanup error: {str(e)}")

def main():
    """Run all backend API tests"""
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}MUN CONFERENCE BACKEND API TEST SUITE{Colors.END}")
    print(f"{Colors.BLUE}Testing URL: {BASE_URL}{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}\n")
    
    results = {
        "total": 0,
        "passed": 0,
        "failed": 0
    }
    
    # Test 1: GET initial state
    results["total"] += 1
    if test_get_registrations_empty():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 2: POST create registration
    results["total"] += 1
    first_id = test_post_registration()
    if first_id:
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 3: GET with data
    results["total"] += 1
    if test_get_registrations_with_data():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 4: PUT update to approved
    results["total"] += 1
    if test_put_update_status(first_id):
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 5: PUT update to rejected
    results["total"] += 1
    if test_put_update_to_rejected():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 6: PUT with invalid ID (404)
    results["total"] += 1
    if test_put_invalid_id():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 7: PUT with missing fields (400)
    results["total"] += 1
    if test_put_missing_fields():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 8: DELETE registration
    results["total"] += 1
    if test_delete_registration():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 9: DELETE non-existent (404)
    results["total"] += 1
    if test_delete_non_existent():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Test 10: DELETE without ID (400)
    results["total"] += 1
    if test_delete_missing_id():
        results["passed"] += 1
    else:
        results["failed"] += 1
    
    # Cleanup
    cleanup_test_data()
    
    # Print summary
    print(f"\n{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"{Colors.BLUE}TEST SUMMARY{Colors.END}")
    print(f"{Colors.BLUE}{'='*80}{Colors.END}")
    print(f"Total Tests: {results['total']}")
    print(f"{Colors.GREEN}Passed: {results['passed']}{Colors.END}")
    print(f"{Colors.RED}Failed: {results['failed']}{Colors.END}")
    
    if results['failed'] == 0:
        print(f"\n{Colors.GREEN}🎉 ALL TESTS PASSED! 🎉{Colors.END}\n")
        return 0
    else:
        print(f"\n{Colors.RED}⚠️  SOME TESTS FAILED ⚠️{Colors.END}\n")
        return 1

if __name__ == "__main__":
    sys.exit(main())

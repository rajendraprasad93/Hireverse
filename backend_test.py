#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class HRDecisionAPITester:
    def __init__(self, base_url="https://ethic-hr.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tokens = {}  # Store tokens for different users
        self.test_data = {}  # Store created test data
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            self.failed_tests.append({"name": name, "details": details})
            print(f"❌ {name} - {details}")

    def make_request(self, method, endpoint, data=None, token=None, expected_status=200):
        """Make HTTP request with proper headers"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            return success, response.json() if response.content else {}, response.status_code

        except requests.exceptions.RequestException as e:
            return False, {"error": str(e)}, 0
        except json.JSONDecodeError:
            return False, {"error": "Invalid JSON response"}, response.status_code

    # ==================== Authentication Tests ====================

    def test_register_users(self):
        """Test user registration for different roles"""
        test_users = [
            {"email": "test_hr@test.com", "password": "testpass123", "full_name": "Test HR User", "role": "HR"},
            {"email": "test_admin@test.com", "password": "testpass123", "full_name": "Test Admin User", "role": "ADMIN"},
            {"email": "test_candidate@test.com", "password": "testpass123", "full_name": "Test Candidate", "role": "CANDIDATE"}
        ]

        for user_data in test_users:
            success, response, status = self.make_request('POST', 'auth/register', user_data, expected_status=200)
            self.log_test(f"Register {user_data['role']} user", success, 
                         f"Status: {status}, Response: {response}")

    def test_login_existing_users(self):
        """Test login with existing seeded users"""
        test_logins = [
            {"email": "hr@company.com", "password": "password123", "role": "HR"},
            {"email": "admin@company.com", "password": "password123", "role": "ADMIN"},
            {"email": "hr2@company.com", "password": "password123", "role": "HR"}
        ]

        for login_data in test_logins:
            success, response, status = self.make_request('POST', 'auth/login', 
                                                        {"email": login_data["email"], "password": login_data["password"]})
            
            if success and 'access_token' in response:
                self.tokens[login_data["role"]] = response['access_token']
                self.tokens[f"{login_data['role']}_user"] = response['user']
                self.log_test(f"Login {login_data['role']} user", True)
            else:
                self.log_test(f"Login {login_data['role']} user", False, 
                             f"Status: {status}, Response: {response}")

    def test_auth_me(self):
        """Test /auth/me endpoint"""
        for role in ['HR', 'ADMIN']:
            if role in self.tokens:
                success, response, status = self.make_request('GET', 'auth/me', token=self.tokens[role])
                self.log_test(f"Get current user info ({role})", success, 
                             f"Status: {status}, Response: {response}")

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        success, response, status = self.make_request('POST', 'auth/login', 
                                                    {"email": "invalid@test.com", "password": "wrongpass"}, 
                                                    expected_status=401)
        self.log_test("Invalid login rejection", success, f"Status: {status}")

    # ==================== Decision Tests ====================

    def test_get_stats(self):
        """Test stats endpoint"""
        for role in ['HR', 'ADMIN']:
            if role in self.tokens:
                success, response, status = self.make_request('GET', 'stats', token=self.tokens[role])
                
                if success and isinstance(response, dict):
                    required_keys = ['total_decisions', 'pending_decisions', 'my_pending', 'high_risk_pending']
                    has_all_keys = all(key in response for key in required_keys)
                    self.log_test(f"Get stats ({role})", has_all_keys, 
                                 f"Status: {status}, Keys: {list(response.keys())}")
                else:
                    self.log_test(f"Get stats ({role})", False, f"Status: {status}, Response: {response}")

    def test_get_decisions(self):
        """Test getting decisions with various filters"""
        if 'HR' in self.tokens:
            # Test get all decisions
            success, response, status = self.make_request('GET', 'decisions', token=self.tokens['HR'])
            self.log_test("Get all decisions", success and isinstance(response, list), 
                         f"Status: {status}, Count: {len(response) if isinstance(response, list) else 'N/A'}")

            # Test get my queue
            success, response, status = self.make_request('GET', 'decisions?my_queue=true', token=self.tokens['HR'])
            self.log_test("Get my queue", success and isinstance(response, list), 
                         f"Status: {status}, Count: {len(response) if isinstance(response, list) else 'N/A'}")

            # Test filter by status
            success, response, status = self.make_request('GET', 'decisions?status=PENDING', token=self.tokens['HR'])
            self.log_test("Get pending decisions", success and isinstance(response, list), 
                         f"Status: {status}, Count: {len(response) if isinstance(response, list) else 'N/A'}")

            # Store a decision ID for later tests
            if success and isinstance(response, list) and len(response) > 0:
                self.test_data['decision_id'] = response[0]['id']

    def test_get_decision_detail(self):
        """Test getting individual decision details"""
        if 'decision_id' in self.test_data and 'HR' in self.tokens:
            decision_id = self.test_data['decision_id']
            success, response, status = self.make_request('GET', f'decisions/{decision_id}', token=self.tokens['HR'])
            
            if success and isinstance(response, dict) and 'id' in response:
                self.log_test("Get decision detail", True)
            else:
                self.log_test("Get decision detail", False, f"Status: {status}, Response: {response}")

    def test_create_decision(self):
        """Test creating a new decision"""
        if 'HR' in self.tokens:
            new_decision = {
                "decision_type": "HIRE",
                "candidate_name": "Test Candidate",
                "candidate_email": "testcandidate@test.com",
                "position": "Software Engineer",
                "department": "Engineering",
                "ai_proposal": "Recommend hiring based on strong technical skills and cultural fit.",
                "ai_confidence": 0.85,
                "risk_level": "LOW",
                "risk_indicators": [],
                "assigned_to": self.tokens['HR_user']['id'],
                "assigned_to_name": self.tokens['HR_user']['full_name']
            }

            success, response, status = self.make_request('POST', 'decisions', new_decision, 
                                                        token=self.tokens['HR'], expected_status=200)
            
            if success and isinstance(response, dict) and 'id' in response:
                self.test_data['created_decision_id'] = response['id']
                self.log_test("Create decision", True)
            else:
                self.log_test("Create decision", False, f"Status: {status}, Response: {response}")

    def test_authorize_decision(self):
        """Test authorizing a decision"""
        if 'created_decision_id' in self.test_data and 'HR' in self.tokens:
            decision_id = self.test_data['created_decision_id']
            authorization = {
                "action": "APPROVE",
                "justification": "Test authorization - candidate meets all requirements"
            }

            success, response, status = self.make_request('POST', f'decisions/{decision_id}/authorize', 
                                                        authorization, token=self.tokens['HR'])
            
            if success and isinstance(response, dict) and response.get('status') == 'AUTHORIZED':
                self.log_test("Authorize decision", True)
            else:
                self.log_test("Authorize decision", False, f"Status: {status}, Response: {response}")

    # ==================== Admin-Only Tests ====================

    def test_audit_logs(self):
        """Test audit logs (Admin only)"""
        if 'ADMIN' in self.tokens:
            success, response, status = self.make_request('GET', 'audit-logs', token=self.tokens['ADMIN'])
            
            if success and isinstance(response, list):
                self.log_test("Get audit logs (Admin)", True, f"Count: {len(response)}")
            else:
                self.log_test("Get audit logs (Admin)", False, f"Status: {status}, Response: {response}")

        # Test that HR cannot access audit logs
        if 'HR' in self.tokens:
            success, response, status = self.make_request('GET', 'audit-logs', token=self.tokens['HR'], expected_status=403)
            self.log_test("Audit logs access denied for HR", success, f"Status: {status}")

    def test_feedback_endpoints(self):
        """Test feedback submission and retrieval"""
        # Test feedback submission (no auth required)
        feedback_data = {
            "candidate_email": "john.williams@email.com",
            "decision_id": self.test_data.get('decision_id', 'test-id'),
            "message": "Test feedback message",
            "feedback_type": "FEEDBACK"
        }

        success, response, status = self.make_request('POST', 'feedback', feedback_data)
        self.log_test("Submit feedback", success, f"Status: {status}")

        # Test feedback retrieval (Admin only)
        if 'ADMIN' in self.tokens:
            success, response, status = self.make_request('GET', 'feedback', token=self.tokens['ADMIN'])
            self.log_test("Get feedback (Admin)", success and isinstance(response, list), 
                         f"Status: {status}, Count: {len(response) if isinstance(response, list) else 'N/A'}")

    # ==================== Candidate Status Tests ====================

    def test_candidate_status(self):
        """Test candidate status endpoint (no auth required)"""
        test_emails = ["john.williams@email.com", "maria.garcia@email.com", "robert.johnson@email.com"]
        
        for email in test_emails:
            success, response, status = self.make_request('GET', f'candidate/status/{email}')
            self.log_test(f"Get candidate status ({email})", success and isinstance(response, list), 
                         f"Status: {status}, Count: {len(response) if isinstance(response, list) else 'N/A'}")

    # ==================== Authorization Tests ====================

    def test_unauthorized_access(self):
        """Test endpoints without proper authorization"""
        # Test accessing protected endpoints without token
        protected_endpoints = [
            ('GET', 'decisions'),
            ('GET', 'stats'),
            ('GET', 'auth/me')
        ]

        for method, endpoint in protected_endpoints:
            success, response, status = self.make_request(method, endpoint, expected_status=403)
            self.log_test(f"Unauthorized access blocked ({endpoint})", success, f"Status: {status}")

    # ==================== Main Test Runner ====================

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting HR Decision Authorization Platform API Tests")
        print("=" * 60)

        # Authentication Tests
        print("\n📝 Testing Authentication...")
        self.test_register_users()
        self.test_login_existing_users()
        self.test_auth_me()
        self.test_invalid_login()

        # Decision Management Tests
        print("\n📊 Testing Decision Management...")
        self.test_get_stats()
        self.test_get_decisions()
        self.test_get_decision_detail()
        self.test_create_decision()
        self.test_authorize_decision()

        # Admin Features Tests
        print("\n🔒 Testing Admin Features...")
        self.test_audit_logs()
        self.test_feedback_endpoints()

        # Candidate Features Tests
        print("\n👤 Testing Candidate Features...")
        self.test_candidate_status()

        # Security Tests
        print("\n🛡️ Testing Security...")
        self.test_unauthorized_access()

        # Print Results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"  - {test['name']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = HRDecisionAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())
from django.test import TestCase
from .models import Organization, Project, Task, TaskComment
from datetime import date

class OrganizationTestCase(TestCase):
    def test_create_organization(self):
        """Test creating an organization"""
        org = Organization.objects.create(
            name="Test Corp",
            slug="test-corp",
            contact_email="contact@testcorp.com"
        )
        self.assertEqual(org.name, "Test Corp")
        self.assertEqual(org.slug, "test-corp")
        self.assertEqual(str(org), "Test Corp")

class ProjectTestCase(TestCase):
    def setUp(self):
        """Create test organization for all project tests"""
        self.org = Organization.objects.create(
            name="Test Corp",
            slug="test-corp",
            contact_email="contact@testcorp.com"
        )

    def test_create_project(self):
        """Test creating a project"""
        project = Project.objects.create(
            name="Test Project",
            organization=self.org,
            description="Test description",
            status="active"
        )
        self.assertEqual(project.name, "Test Project")
        self.assertEqual(project.organization, self.org)
        self.assertEqual(project.status, "active")
        self.assertEqual(str(project), "Test Project")

    def test_project_default_status(self):
        """Test that project defaults to active status"""
        project = Project.objects.create(
            name="Test Project",
            organization=self.org
        )
        self.assertEqual(project.status, "active")

    def test_project_belongs_to_organization(self):
        """Test that project is linked to organization"""
        project = Project.objects.create(
            name="Test Project",
            organization=self.org
        )
        # Test reverse relationship
        self.assertIn(project, self.org.projects.all())

class TaskTestCase(TestCase):
    def setUp(self):
        """Create test data"""
        self.org = Organization.objects.create(
            name="Test Corp",
            slug="test-corp",
            contact_email="contact@testcorp.com"
        )
        self.project = Project.objects.create(
            name="Test Project",
            organization=self.org
        )

    def test_create_task(self):
        """Test creating a task"""
        task = Task.objects.create(
            project=self.project,
            title="Test Task",
            description="Test description",
            status="todo",
            assignee_email="test@example.com"
        )
        self.assertEqual(task.title, "Test Task")
        self.assertEqual(task.project, self.project)
        self.assertEqual(task.status, "todo")
        self.assertEqual(str(task), "Test Task")

    def test_task_default_status(self):
        """Test that task defaults to todo status"""
        task = Task.objects.create(
            project=self.project,
            title="Test Task"
        )
        self.assertEqual(task.status, "todo")

class TaskCommentTestCase(TestCase):
    def setUp(self):
        """Create test data"""
        self.org = Organization.objects.create(
            name="Test Corp",
            slug="test-corp",
            contact_email="contact@testcorp.com"
        )
        self.project = Project.objects.create(
            name="Test Project",
            organization=self.org
        )
        self.task = Task.objects.create(
            project=self.project,
            title="Test Task"
        )

    def test_create_comment(self):
        """Test creating a comment"""
        comment = TaskComment.objects.create(
            task=self.task,
            author_email="author@example.com",
            content="This is a test comment"
        )
        self.assertEqual(comment.content, "This is a test comment")
        self.assertEqual(comment.author_email, "author@example.com")
        self.assertEqual(comment.task, self.task)

    def test_comment_belongs_to_task(self):
        """Test that comment is linked to task"""
        comment = TaskComment.objects.create(
            task=self.task,
            author_email="author@example.com",
            content="Test comment"
        )
        # Test reverse relationship
        self.assertIn(comment, self.task.comments.all())
import graphene
from graphene_django import DjangoObjectType
from .models import Organization, Project, Task, TaskComment

# --- 1. Nodes ---
class OrganizationType(DjangoObjectType):
    class Meta:
        model = Organization
        fields = ("id", "name", "slug", "contact_email", "projects")

class ProjectType(DjangoObjectType):
    class Meta:
        model = Project
        fields = ("id", "name", "description", "status", "due_date", "tasks", "organization")
    
    task_count = graphene.Int()
    completed_task_count = graphene.Int()

    def resolve_task_count(self, info):
        return self.tasks.count()

    def resolve_completed_task_count(self, info):
        return self.tasks.filter(status='done').count()

class TaskType(DjangoObjectType):
    class Meta:
        model = Task
        fields = ("id", "title", "description", "status", "assignee_email", "project", "comments")

class CommentType(DjangoObjectType):
    class Meta:
        model = TaskComment
        fields = ("id", "content", "author_email", "created_at")

# --- 2. Mutations ---

class CreateProject(graphene.Mutation):
    class Arguments:
        name = graphene.String(required=True)
        organization_slug = graphene.String(required=True)
        description = graphene.String()

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()

    def mutate(self, info, name, organization_slug, description=""):
        try:
            org = Organization.objects.get(slug=organization_slug)
            project = Project.objects.create(name=name, organization=org, description=description)
            return CreateProject(project=project, success=True)
        except Organization.DoesNotExist:
            raise Exception("Organization not found!")

class UpdateProject(graphene.Mutation):
    class Arguments:
        project_id = graphene.ID(required=True)
        description = graphene.String()

    project = graphene.Field(ProjectType)
    success = graphene.Boolean()

    def mutate(self, info, project_id, description):
        try:
            project = Project.objects.get(pk=project_id)
            project.description = description
            project.save()
            return UpdateProject(project=project, success=True)
        except Project.DoesNotExist:
            raise Exception("Project not found")

class CreateTask(graphene.Mutation):
    class Arguments:
        project_id = graphene.ID(required=True)
        title = graphene.String(required=True)
        assignee_email = graphene.String()

    task = graphene.Field(TaskType)
    success = graphene.Boolean()

    def mutate(self, info, project_id, title, assignee_email=""):
        try:
            project = Project.objects.get(pk=project_id)
            task = Task.objects.create(project=project, title=title, assignee_email=assignee_email)
            return CreateTask(task=task, success=True)
        except Project.DoesNotExist:
            raise Exception("Project not found")

class UpdateTaskStatus(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        status = graphene.String(required=True)

    task = graphene.Field(TaskType)
    success = graphene.Boolean()

    def mutate(self, info, task_id, status):
        task = Task.objects.get(pk=task_id)
        task.status = status
        task.save()
        return UpdateTaskStatus(task=task, success=True)

class CreateComment(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        content = graphene.String(required=True)
        author_email = graphene.String(required=True) 

    comment = graphene.Field(CommentType)
    success = graphene.Boolean()

    def mutate(self, info, task_id, content, author_email):
        try:
            task = Task.objects.get(pk=task_id)
            comment = TaskComment.objects.create(task=task, content=content, author_email=author_email)
            return CreateComment(comment=comment, success=True)
        except Task.DoesNotExist:
            raise Exception("Task not found")

# --- 3. Root Query & Mutation ---

class Query(graphene.ObjectType):
    projects_by_org = graphene.List(ProjectType, slug=graphene.String(required=True))

    def resolve_projects_by_org(self, info, slug):
        try:
            return Project.objects.filter(organization__slug=slug)
        except:
            return []

class Mutation(graphene.ObjectType):
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    create_task = CreateTask.Field()
    update_task_status = UpdateTaskStatus.Field()
    create_comment = CreateComment.Field()

schema = graphene.Schema(query=Query, mutation=Mutation)
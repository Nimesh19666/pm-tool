from django.db import models

# 1. Abstract Base Class (Senior Pattern: DRY Principle)
# All other models will inherit from this to get timestamps automatically.
class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True

# 2. Organization (The Multi-Tenant Core)
class Organization(TimeStampedModel):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True) 
    contact_email = models.EmailField()

    def __str__(self):
        return self.name

# 3. Project
class Project(TimeStampedModel):
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('on_hold', 'On Hold'),
    )
    
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name='projects')
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    due_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.name

# 4. Task
class Task(TimeStampedModel):
    STATUS_CHOICES = (
        ('todo', 'To Do'),
        ('in_progress', 'In Progress'),
        ('done', 'Done'),
    )

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='todo')
    assignee_email = models.EmailField(blank=True) 
    due_date = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return self.title
# 5. Task Comment
class TaskComment(TimeStampedModel):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='comments')
    author_email = models.EmailField()
    content = models.TextField()

    def __str__(self):
        return f"Comment on {self.task.title}"
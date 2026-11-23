# ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
# Infrastructure Variables - AWS Mumbai (ap-south-1)

variable "aws_region" {
  description = "AWS Region (Must be in India for DPDP compliance)"
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "production"
}

variable "project_name" {
  description = "Project identifier"
  type        = string
  default     = "chunechehre"
}

variable "domain_name" {
  description = "Primary domain name for the civic portal"
  type        = string
  default     = "chunechehre.in"
}

variable "db_instance_class" {
  description = "RDS PostgreSQL instance type"
  type        = string
  default     = "db.t4g.medium"
}

variable "app_container_image" {
  description = "ECR image URI for Next.js/API container"
  type        = string
  default     = "public.ecr.aws/chunechehre/web:latest"
}

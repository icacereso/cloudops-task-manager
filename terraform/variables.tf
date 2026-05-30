variable "aws_region" {
  default = "us-east-1"
}

variable "project_name" {
  default = "cloudops-task-manager"
}

variable "my_ip_cidr" {
  description = "IP pública autorizada para SSH y puertos administrativos"
  default     = "0.0.0.0/0"
}
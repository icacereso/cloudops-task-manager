resource "aws_instance" "k3s_server" {
  ami                    = "ami-0911380f0d41ff90c"
  instance_type          = "t3.small"
  key_name               = "cloudops-key"
  vpc_security_group_ids = [aws_security_group.cloudops_sg.id]

  root_block_device {
    volume_size = 20
    volume_type = "gp3"
  }

  tags = {
    Name    = "cloudops-k3s-server"
    Project = var.project_name
    Role    = "kubernetes-control-plane"
  }
}
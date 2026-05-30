output "instance_public_ip" {
  value = aws_instance.k3s_server.public_ip
}

output "instance_public_dns" {
  value = aws_instance.k3s_server.public_dns
}

output "security_group_id" {
  value = aws_security_group.cloudops_sg.id
}
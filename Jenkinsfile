pipeline {
    agent any

    environment {
        DOCKER_REGISTRY = "your-docker-registry" // Replace with your registry
        KUBECONFIG_CREDENTIAL_ID = "kubeconfig-credentials" // Replace with your Jenkins credential ID
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Backend') {
            steps {
                dir('backend/proctoring-service') {
                    sh 'chmod +x mvnw'
                    sh './mvnw clean package -DskipTests'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                script {
                    docker.build("${DOCKER_REGISTRY}/frontend:latest", "-f frontend/Dockerfile frontend")
                    docker.build("${DOCKER_REGISTRY}/backend:latest", "-f backend/proctoring-service/Dockerfile backend/proctoring-service")
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                withKubeConfig([credentialsId: KUBECONFIG_CREDENTIAL_ID]) {
                    sh 'kubectl apply -f k8s/'
                }
            }
        }
    }
}

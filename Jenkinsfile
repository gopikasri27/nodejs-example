
pipeline {
    agent {
        label 'linux-agent'
    }

    environment {
        IMAGE_NAME = 'gops27/nodejs-example'
        IMAGE_TAG = '1.0'
    }

    stages {
        stage('Checkout Source') {
            steps {
                git branch: 'master',
                    url: 'https://github.com/gopikasri27/nodejs-example.git'
            }
        }

        stage('Run Unit Tests') {
            steps {
                sh '''
                    sudo docker run --rm \
                    -v "$WORKSPACE:/app" \
                    -w /app \
                    node:24 npm test
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    sudo docker build \
                    -t ${IMAGE_NAME}:${IMAGE_TAG} .
                '''
            }
        }

        stage('Push Image to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                        echo "$DOCKER_PASS" | sudo docker login \
                        -u "$DOCKER_USER" --password-stdin

                        sudo docker push ${IMAGE_NAME}:${IMAGE_TAG}

                        sudo docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                withKubeConfig(
                    credentialsId: 'minikube-kubeconfig'
                ) {
                    sh '''
                        kubectl apply -f k8s/

                        kubectl rollout status deployment/nodejs-deployment \
                        --timeout=120s

                        kubectl get pods
                        kubectl get service nodejs-service
                    '''
                }
            }
        }

        stage('Verify Application') {
            steps {
                withKubeConfig(
                    credentialsId: 'minikube-kubeconfig'
                ) {
                    sh '''
                        curl --retry 10 --retry-delay 5 \
                        http://$(minikube ip):30080
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CI/CD Pipeline completed successfully!'
        }

        failure {
            echo 'CI/CD Pipeline failed. Check the console output.'
        }
    }
}

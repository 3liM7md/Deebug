import torch
import torch.nn as nn
import torch.optim as optim
import torchvision
import torchvision.transforms as transforms
def main(model_name):
  # Load MNIST dataset
  transform = transforms.Compose([
      transforms.Resize((32, 32)),  # Resize images to 32x32
      transforms.ToTensor(),  # Convert images to tensors
  ])

  trainset = torchvision.datasets.MNIST(root='./data', train=True, download=True, transform=transform)
  trainloader = torch.utils.data.DataLoader(trainset, batch_size=64, shuffle=True)

  testset = torchvision.datasets.MNIST(root='./data', train=False, download=True, transform=transform)
  testloader = torch.utils.data.DataLoader(testset, batch_size=1024, shuffle=False)

  # Define the neural network architecture
  classnet = nn.Sequential(
      nn.Conv2d(1, 16, kernel_size=5),
      nn.ReLU(inplace=True),
      nn.MaxPool2d(kernel_size=2, stride=2),
      nn.Conv2d(16, 512, kernel_size=7),
      nn.ReLU(inplace=True),
      nn.MaxPool2d(kernel_size=2, stride=2),
      nn.Flatten(),
      nn.Linear(512 * 5 * 5, 10),
      nn.LogSoftmax(dim=1)
  )

  # Define the classifier neural network
  class ClassifierNeuralNet(nn.Module):
      def __init__(self, classnet):
          super(ClassifierNeuralNet, self).__init__()
          self.classnet = classnet
          self.nll = nn.NLLLoss(reduction="none")

      def classify(self, x):
          out = self.classnet(x)
          y_pred = out.argmax(dim=1)
          return y_pred

      def forward(self, x, y, reduction="avg"):
          out = self.classnet(x)
          loss = self.nll(out, y)
          if reduction == "sum":
              return loss.sum()
          else:
              return loss.mean()

  # Initialize the classifier neural network
  classifier = ClassifierNeuralNet(classnet)

  # Define optimizer
  optimizer = optim.Adam(classifier.parameters(), lr=0.001)

  # Training loop
  for epoch in range(5):  # 5 epochs for demonstration
      running_loss = 0.0
      for i, data in enumerate(trainloader, 0):
          inputs, labels = data
          optimizer.zero_grad()
          outputs = classifier(inputs, labels)
          loss = outputs
          loss.backward()
          optimizer.step()
          running_loss += loss.item()
          if i % 1000 == 999:  # Print every 1000 mini-batches
              print('[%d, %5d] loss: %.3f' %
                    (epoch + 1, i + 1, running_loss / 1000))
              running_loss = 0.0

  print('Finished Training')

  # Test the network
  losses = []
  correct = 0
  total = 0
  with torch.no_grad():
      for data in testloader:
          images, labels = data
          outputs = classifier(images, labels)
          loss = outputs.item()  # Convert loss tensor to scalar
          losses.append(loss)
          
          predicted = classifier.classify(images)
          total += labels.size(0)
          correct += (predicted == labels).sum().item()

  # Calculate overall loss
  overall_loss = np.mean(losses)

  # Calculate overall accuracy
  overall_accuracy = 100 * correct / total

  # Create array with overall loss and accuracy
  result = np.array([overall_loss, overall_accuracy])

  print('Overall Loss:', overall_loss)
  print('Overall Accuracy:', overall_accuracy)
  print('Result:', result)
  return result
import torch
import torch.nn as nn
import torch.nn.functional as F
import torch.optim as optim
import numpy as np

class binaryClassification(nn.Module):
    def __init__(self):
        super(binaryClassification, self).__init__()
        # Number of input features is 12.
        self.layer_1 = nn.Linear(12, 64) 
        self.layer_2 = nn.Linear(64, 64)
        self.layer_out = nn.Linear(64, 1) 
        self.relu = nn.ReLU()
        self.dropout = nn.Dropout(p=0.1)
        self.batchnorm1 = nn.BatchNorm1d(64)
        self.batchnorm2 = nn.BatchNorm1d(64)
        
    def forward(self, inputs):
        x = self.relu(self.layer_1(inputs))
        x = self.batchnorm1(x)
        x = self.relu(self.layer_2(x))
        x = self.batchnorm2(x)
        x = self.dropout(x)
        x = self.layer_out(x)
        return x

class Net(nn.Module):
    def __init__(self):
        super(Net, self).__init__()
        # 1 input image channel, 6 output channels, 5x5 square convolution
        # kernel
        self.conv1 = nn.Conv2d(1, 6, 5)
        self.conv2 = nn.Conv2d(6, 16, 5)
        # an affine operation: y = Wx + b
        self.fc1 = nn.Linear(16 * 4 * 4, 120) 
        self.binClas = binaryClassification()        
        self.fc2 = nn.Linear(121, 84)
        self.fc3 = nn.Linear(84, 10)
  
    def forward(self, inputs):
        x, features = inputs    # split tuple
        # Max pooling over a (2, 2) window
        x = F.max_pool2d(F.relu(self.conv1(x)), (2, 2))
        # If the size is a square, you can specify with a single number
        x = F.max_pool2d(F.relu(self.conv2(x)), 2)
        # x = torch.flatten(x, 1) # flatten all dimensions except the batch dimension
        # Concatenate with BinaryClassification
        x = torch.flatten(x, 1)
        x = torch.cat([F.relu(self.fc1(x)), self.binClas(features)], dim=1)
        x = F.relu(self.fc2(x))
        x = self.fc3(x)
        return x

# Dummy dataset generator
def generate_dummy_data(batch_size):
    # Generate random image data
    random_images = torch.randn(batch_size, 1, 28, 28)  # Assuming 28x28 images
    # Generate random features for binary classification
    random_features = torch.randn(batch_size, 12)
    return random_images, random_features

# Initialize the network and optimizer
net = Net()
optimizer = optim.SGD(net.parameters(), lr=0.001, momentum=0.9)

# Training loop
def train(epoch):
    net.train()
    for batch_idx in range(100):  # Assuming 100 batches
        # Generate dummy data
        data, features = generate_dummy_data(64)  # Assuming batch size of 64
        optimizer.zero_grad()
        output = net((data, features))
        # Dummy target for demonstration
        target = torch.randint(0, 10, (64,))
        loss = F.cross_entropy(output, target)
        loss.backward()
        optimizer.step()
        if batch_idx % 10 == 0:
            print('Train Epoch: {} [{}/{} ({:.0f}%)]\tLoss: {:.6f}'.format(
                epoch, batch_idx * len(data), 6400,  # Assuming total training samples of 6400
                100. * batch_idx / 100, loss.item()))

# Testing loop
def test():
    net.eval()
    # Generate dummy test data
    data, features = generate_dummy_data(1000)  # Assuming batch size of 1000 for testing
    output = net((data, features))
    # Dummy target for demonstration
    target = torch.randint(0, 10, (1000,))
    test_loss = F.cross_entropy(output, target)
    print('\nTest set: Average loss: {:.4f}'.format(test_loss))

# Training and testing
for epoch in range(1, 3):  # Change 3 to the number of epochs you want to train for
    train(epoch)
    test()
# Save the model
torch.save(net.state_dict(), 'FNN_67872719_correct.pth')

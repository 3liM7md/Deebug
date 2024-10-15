def main(model_name):
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
    import torch.optim as optim
    from torchvision import datasets, transforms

    # Define the neural network architecture
    class MyNet(nn.Module):
        def __init__(self):
            super(MyNet, self).__init__()
            self.conv1 = nn.Conv2d(1,128, kernel_size=3, padding=1)
            self.pool = nn.MaxPool2d(2)
            self.conv2 = nn.Conv2d(128, 256, kernel_size=3, padding=1)
            self.lin1 = nn.Linear(12544, 10)
            self.lin2 = nn.Linear(64, 10) 
            self.norm1 = nn.BatchNorm2d(128)
            self.norm2 = nn.BatchNorm2d(256)
            self.relu = nn.ReLU()

        def forward(self, x):
            x = self.conv1(x)
            x = self.norm1(x)
            x = self.relu(x)
            x = self.pool(x)
            x = self.conv2(x)
            x = self.norm2(x)
            x = self.relu(x)
            x = self.pool(x)
            x = torch.flatten(x, start_dim=1)
            x = self.lin1(x)
            return F.log_softmax(x, dim=1)

    # Download and preprocess the MNIST dataset
    transform = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize((0.1307,), (0.3081,))
    ])

    train_dataset = datasets.MNIST('./data', train=True, download=True, transform=transform)
    test_dataset = datasets.MNIST('./data', train=False, transform=transform)

    train_loader = torch.utils.data.DataLoader(train_dataset, batch_size=64, shuffle=True)
    test_loader = torch.utils.data.DataLoader(test_dataset, batch_size=64, shuffle=False)

    # Initialize the model, optimizer, and loss function
    model = MyNet()
    optimizer = optim.Adam(model.parameters(), lr=0.001)
    criterion = nn.CrossEntropyLoss()

    # Training loop
    epochs = 5
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        for inputs, labels in train_loader:
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            running_loss += loss.item()
            _, predicted = outputs.max(1)
            total += labels.size(0)
            correct += predicted.eq(labels).sum().item()
            
        print(f"Epoch [{epoch+1}/{epochs}], Loss: {running_loss/len(train_loader):.4f}, Accuracy: {100.*correct/total:.2f}%")

    print('Finished Training')

    loss = running_loss/len(train_loader)
    accuracy = 100.*correct/total
    return [loss, accuracy]

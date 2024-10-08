def main(model_name):
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
    import torch.optim as optim
    from torchvision import datasets, transforms

    # Define the HWCNN class
    class HWCNN(nn.Module):
        def __init__(self, num_channels, num_classes):
            super(HWCNN, self).__init__()
            self.conv1 = nn.Conv2d(num_channels, 32, 3, padding=1)
            self.conv2 = nn.Conv2d(32, 64, 3, stride=1, padding=1)
            self.pool1 = nn.MaxPool2d(2)

            self.conv3 = nn.Conv2d(64, 128, 3, stride=1, padding=1)
            self.conv4 = nn.Conv2d(128, 128, 3, stride=1, padding=1)
            self.pool2 = nn.MaxPool2d(2)

            self.conv5 = nn.Conv2d(128, 256, 3, stride=1, padding=1)
            self.conv6 = nn.Conv2d(256, 256, 3, stride=1, padding=1)
            self.pool3 = nn.MaxPool2d(2)

            nn.Flatten()
            self.fc1 = nn.Linear(256*4*4, 512)
            self.fc2 = nn.Linear(256, 512)
            self.fc3 = nn.Linear(256, 10)

        def forward(self, X):
            x = F.relu(self.conv1(X))
            x = F.relu(self.conv2(x))
            x = self.pool1(x)
            x = F.relu(self.conv3(x))
            x = F.relu(self.conv4(x))
            x = self.pool2(x)
            x = F.relu(self.conv5(x))
            x = F.relu(self.conv6(x))
            x = self.pool3(x)
            x = x.reshape(-1, 256*4*4)
            x = F.relu(self.fc1(x))
            x = self.fc2(x)
            x = F.relu(self.fc2(x))
            x = self.fc3(x)
            return x

    # Download and preprocess the CIFAR10 dataset
    transform = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5))
    ])

    train_dataset = datasets.CIFAR10(root='./data', train=True, download=True, transform=transform)
    test_dataset = datasets.CIFAR10(root='./data', train=False, download=True, transform=transform)

    train_loader = torch.utils.data.DataLoader(train_dataset, batch_size=64, shuffle=True)
    test_loader = torch.utils.data.DataLoader(test_dataset, batch_size=64, shuffle=False)

    # Define training, validation, and evaluation functions
    def train(model, criterion, optimizer):
        model.train()
        train_loss = 0.0
        for data, target in train_loader:
            data, target = data.cuda(), target.cuda()
            optimizer.zero_grad()
            output = model(data)
            loss = criterion(output, target)
            loss.backward()
            optimizer.step()
            train_loss += loss.item() * data.size(0)
        return train_loss / len(train_loader.dataset)

    def validate(model, criterion):
        model.eval()
        valid_loss = 0.0
        correct = 0
        with torch.no_grad():
            for data, target in test_loader:
                data, target = data.cuda(), target.cuda()
                output = model(data)
                valid_loss += criterion(output, target).item() * data.size(0)
                pred = output.argmax(dim=1, keepdim=True)
                correct += pred.eq(target.view_as(pred)).sum().item()
        return valid_loss / len(test_loader.dataset), correct / len(test_loader.dataset)

    def accuracy(model, data_loader):
        model.eval()
        correct = 0
        with torch.no_grad():
            for data, target in data_loader:
                data, target = data.cuda(), target.cuda()
                output = model(data)
                pred = output.argmax(dim=1, keepdim=True)
                correct += pred.eq(target.view_as(pred)).sum().item()
        return correct / len(data_loader.dataset)

    def training_stats(train_loss, train_accuracy, valid_loss, valid_accuracy):
        print(f"Train Loss: {train_loss:.4f}, Train Accuracy: {train_accuracy:.2f}%")
        print(f"Valid Loss: {valid_loss:.4f}, Valid Accuracy: {valid_accuracy:.2f}%")

    # Initialize the model, optimizer, and loss function
    cuda = torch.device('cuda')
    model = HWCNN(3, 10).to(cuda)
    optimizer = optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
    criterion = nn.CrossEntropyLoss()

    # Training loop
    epochs = 20
    best_valid_acc = 0
    for epoch in range(epochs):
        print('Epoch number ', epoch + 1)
        train_loss = train(model, criterion, optimizer)
        train_accuracy = accuracy(model, train_loader)
        valid_loss, valid_accuracy = validate(model, criterion)
        if best_valid_acc < valid_accuracy:
            best_valid_acc = valid_accuracy
        training_stats(train_loss, train_accuracy, valid_loss, valid_accuracy)

    print('Best validation accuracy:', best_valid_acc)
    return [valid_loss, valid_accuracy]
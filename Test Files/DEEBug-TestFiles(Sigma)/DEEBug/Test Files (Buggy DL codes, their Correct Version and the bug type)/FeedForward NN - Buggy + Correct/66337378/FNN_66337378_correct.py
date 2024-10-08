def main(model_name):
    import torch
    import torch.nn as nn
    import torch.optim as optim
    import numpy as np

    dummy_data = torch.randn(100, 3, 32, 32)
    dummy_targets = torch.randint(0, 10, (100,))

    net2 = nn.Sequential(
        nn.Conv2d(3, 8, kernel_size=5, padding=0),
        nn.ReLU(),
        nn.MaxPool2d(kernel_size=2, stride=2),
        nn.Conv2d(8, 16, kernel_size=5, padding=0),
        nn.ReLU(),
        nn.MaxPool2d(kernel_size=2, stride=2),
        nn.Flatten()
    )

    with torch.no_grad():
        out = net2(dummy_data)
        flattened_size = out.size(1)

    net2.add_module('linear1', nn.Linear(flattened_size, 64))
    net2.add_module('relu1', nn.ReLU())
    net2.add_module('linear2', nn.Linear(64, 10))

    criterion = nn.CrossEntropyLoss()

    optimizer = optim.SGD(net2.parameters(), lr=0.001, momentum=0.9)

    epochs = 10
    for epoch in range(epochs):
        running_loss = 0.0
        for i in range(len(dummy_data)):
            optimizer.zero_grad()
            outputs = net2(dummy_data[i].unsqueeze(0)) 
            loss = criterion(outputs, dummy_targets[i].unsqueeze(0))
            loss.backward()
            optimizer.step()
            running_loss += loss.item()
        
        print(f'Epoch {epoch+1}, Loss: {running_loss / len(dummy_data)}')

    correct = 0
    total = 0
    with torch.no_grad():
        for i in range(len(dummy_data)):
            outputs = net2(dummy_data[i].unsqueeze(0))
            _, predicted = torch.max(outputs.data, 1)
            total += 1
            correct += (predicted == dummy_targets[i]).sum().item()

    accuracy = correct / total
    result = [running_loss / len(dummy_data), accuracy]
    return result
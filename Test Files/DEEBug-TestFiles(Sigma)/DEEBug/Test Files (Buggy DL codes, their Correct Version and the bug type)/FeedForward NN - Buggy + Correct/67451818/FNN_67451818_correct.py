import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as transforms
import torchvision.models as models
import random

# Dummy Dataset
class DummyDataset(Dataset):
    def __init__(self, num_samples):
        self.num_samples = num_samples

    def __len__(self):
        return self.num_samples

    def __getitem__(self, idx):
        image = torch.rand(3, 256, 256)  # Random image with shape [3, 256, 256]
        label = torch.randint(0, 5, (256, 256), dtype=torch.long)  # Random label with shape [256, 256]
        return image, label

# Dummy DataLoader
batch_size = 32
dataset = DummyDataset(num_samples=32)
dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=True)

# Define DeeplabV3_ResNet50 model
class DeeplabV3_ResNet50(nn.Module):
    def __init__(self, num_classes):
        super(DeeplabV3_ResNet50, self).__init__()
        self.model = models.segmentation.deeplabv3_resnet50(pretrained=False, progress=True)
        self.model.classifier[-1] = nn.Conv2d(256, num_classes, kernel_size=(1, 1), stride=(1, 1))

    def forward(self, x):
        return self.model(x)['out']

# Initialize model, loss, and optimizer
# Initialize model, loss, and optimizer
model = DeeplabV3_ResNet50(num_classes=5)
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=0.001)

# Training loop
num_epochs = 2
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)
for epoch in range(num_epochs):
    running_loss = 0.0
    for i, (inputs, targets) in enumerate(dataloader):
        inputs, targets = inputs.to(device), targets.to(device)
        
        # Zero the parameter gradients
        optimizer.zero_grad()

        # Forward pass
        outputs = model(inputs)
        loss = criterion(outputs, targets)
        
        # Backward pass and optimize
        loss.backward()
        optimizer.step()

        running_loss += loss.item()
        if i % 10 == 9:  # Print every 10 mini-batches
            print('[%d, %5d] loss: %.3f' %
                  (epoch + 1, i + 1, running_loss / 10))
            running_loss = 0.0

print('Finished Training')
torch.save(model.state_dict(), 'FNN_67451818_correct.pth')

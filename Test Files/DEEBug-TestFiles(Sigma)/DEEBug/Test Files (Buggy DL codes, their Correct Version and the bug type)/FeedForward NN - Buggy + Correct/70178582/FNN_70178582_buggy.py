import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np

# Define a dummy dataset generator
def generate_dummy_data(batch_size, input_size, labels_size):
    return torch.randn(batch_size, *input_size), torch.randint(0, labels_size, (batch_size,))

# Dummy dataset parameters
input_size = (3, 64, 64)  # Assuming input images of size 3x64x64
batch_size = 64
labels_size = 64  # Number of labels

# Dummy data loader (for demonstration purposes)
class DummyDataLoader:
    def __init__(self, batch_size, input_size, labels_size):
        self.batch_size = batch_size
        self.input_size = input_size
        self.labels_size = labels_size

    def __iter__(self):
        return iter([generate_dummy_data(self.batch_size, self.input_size, self.labels_size)])

# Define the classifier model
class Classifier(nn.Module):
    def __init__(self, labels=10):
        super(Classifier, self).__init__()
        self.fc = nn.Linear(3 * 64 * 64, labels)
    
    def forward(self, x):
        out = x.reshape(x.size(0), -1) 
        out = self.fc(out)
        return out

# Create an instance of the model
modell = Classifier(labels=labels_size)

# Dummy data loader
train_loader = DummyDataLoader(batch_size, input_size, labels_size)

# Training parameters
nepochs = 5
losses = np.zeros(nepochs)
loss_fn = nn.CrossEntropyLoss()
optimizer = optim.Adam(modell.parameters(), lr=0.001)

# Training loop
for epoch in range(nepochs):
    running_loss = 0.0
    n = 0
    
    for data in train_loader:
        # Single batch
        if n == 1:
            break
        
        inputs, labels = data
        optimizer.zero_grad()
        outputs = modell(inputs)
        loss = loss_fn(outputs, torch.max(labels, 1)[1])
        loss.backward()
        optimizer.step()
        running_loss += loss.item()
        n += 1

    losses[epoch] = running_loss / n
    print(f"epoch: {epoch+1} loss: {losses[epoch] : .3f}")

import torch
import torch.nn as nn

class CustomLSTM(nn.Module):
    def __init__(self, input_size, hidden_size, num_layers=1, dropout=0.3):
        super(CustomLSTM, self).__init__()
        self.input_size = input_size
        self.hidden_size = hidden_size
        self.num_layers = num_layers

        self.lstm_layers = nn.ModuleList()
        self.dropout_layers = nn.ModuleList()

        for i in range(num_layers):
            input_size = input_size if i == 0 else hidden_size
            self.lstm_layers.append(nn.LSTM(input_size, hidden_size, batch_first=True))
            if i < num_layers - 1:
                self.dropout_layers.append(nn.Dropout(dropout))

    def forward(self, input_seq, initial_state=None):
        if initial_state is None:
            h_0 = torch.zeros(self.num_layers, input_seq.size(0), self.hidden_size, dtype=torch.float32)
            c_0 = torch.zeros(self.num_layers, input_seq.size(0), self.hidden_size, dtype=torch.float32)
        else:
            h_0, c_0 = initial_state

        hidden_seq = input_seq

        for i in range(self.num_layers):
            hidden_seq, _ = self.lstm_layers[i](hidden_seq, (h_0[i].unsqueeze(0), c_0[i].unsqueeze(0)))
            if i < self.num_layers - 1:
                hidden_seq = self.dropout_layers[i](hidden_seq)

        return hidden_seq

def generate_dummy_data(num_samples, input_size, seq_length):
    x = torch.randn(num_samples, seq_length, input_size)
    y = torch.randint(0, 2, (num_samples,))
    return x, y

def main(model):
    input_size = 10
    hidden_size = 20
    num_layers = 3
    dropout = 0.3
    num_samples = 100
    seq_length = 5

    model = CustomLSTM(input_size, hidden_size, num_layers, dropout)

    x_train, y_train = generate_dummy_data(num_samples, input_size, seq_length)

    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.parameters())

    for epoch in range(5):
        optimizer.zero_grad()

        output = model(x_train)
        output = output[:, -1, :]

        loss = criterion(output, y_train)
        loss.backward()
        optimizer.step()

        print(f"Epoch [{epoch+1}/5], Loss: {loss.item():.4f}")

    torch.save(model.state_dict(), 'mymodel.pth')

    x_test, y_test = generate_dummy_data(num_samples, input_size, seq_length)
    with torch.no_grad():
        output = model(x_test)
        output = output[:, -1, :]
        _, predicted = torch.max(output, 1)
        accuracy = (predicted == y_test).sum().item() / num_samples
    return accuracy

if __name__ == '__main__':
    score = main('my_model')
    print(f"Test accuracy: {score:.4f}")


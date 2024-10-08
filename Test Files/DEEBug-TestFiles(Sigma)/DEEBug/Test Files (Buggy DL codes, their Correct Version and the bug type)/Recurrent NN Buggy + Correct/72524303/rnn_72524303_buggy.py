import torch
import torch.nn as nn

class CustomLSTM(nn.Module):
    def __init__(self, input_size, hidden_size, dropout=0.3):
        super(CustomLSTM, self).__init__()
        self.input_size = input_size
        self.hidden_size = hidden_size

        self.forget_gate = nn.Linear(input_size + hidden_size, hidden_size)
        self.input_gate = nn.Linear(input_size + hidden_size, hidden_size)
        self.output_gate = nn.Linear(input_size + hidden_size, hidden_size)
        self.cell_gate = nn.Linear(input_size + hidden_size, hidden_size)

        self.dropout = nn.Dropout(dropout)

    def forward(self, input_seq, initial_state=None):
        if initial_state is None:
            h_t = torch.zeros(input_seq.size(0), self.hidden_size, dtype=torch.float32)
            c_t = torch.zeros(input_seq.size(0), self.hidden_size, dtype=torch.float32)
        else:
            h_t, c_t = initial_state

        hidden_seq = []

        for t in range(input_seq.size(1)):
            x_t = input_seq[:, t, :]

            combined = torch.cat((x_t, h_t), dim=1)

            f_t = torch.sigmoid(self.forget_gate(combined))
            i_t = torch.sigmoid(self.input_gate(combined))
            o_t = torch.sigmoid(self.output_gate(combined))
            c_tilde_t = torch.tanh(self.cell_gate(combined))

            c_t = f_t * c_t + i_t * c_tilde_t
            h_t = o_t * torch.tanh(c_t)

            hidden_seq.append(h_t.unsqueeze(1))

        hidden_seq = torch.cat(hidden_seq, dim=1)
        hidden_seq = self.dropout(hidden_seq)

        return hidden_seq, (h_t, c_t)

def generate_dummy_data(num_samples, input_size, seq_length):
    x = torch.randn(num_samples, seq_length, input_size)
    y = torch.randint(0, 2, (num_samples,))
    return x, y

def main(model):
    input_size = 10
    hidden_size = 20
    num_samples = 100
    seq_length = 5
    model = CustomLSTM(input_size, hidden_size)
    x_train, y_train = generate_dummy_data(num_samples, input_size, seq_length)
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.parameters())

    for epoch in range(5):
        optimizer.zero_grad()

        output, _ = model(x_train)
        output = output[:, -1, :]

        loss = criterion(output, y_train)
        loss.backward()
        optimizer.step()

        print(f"Epoch [{epoch+1}/5], Loss: {loss.item():.4f}")
    torch.save(model.state_dict(), 'mymodel.pth')

    x_test, y_test = generate_dummy_data(num_samples, input_size, seq_length)
    with torch.no_grad():
        output, _ = model(x_test)
        output = output[:, -1, :]
        _, predicted = torch.max(output, 1)
        accuracy = (predicted == y_test).sum().item() / num_samples
    return accuracy

if __name__ == '__main__':
    score = main('my_model')
    print(f"Test accuracy: {score:.4f}")


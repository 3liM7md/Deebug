def main(model_name):
    from keras.utils import plot_model
    from keras.models import Sequential
    from keras.layers import Dense
    from keras import optimizers
    import numpy

    # fix random seed for reproducibility
    numpy.random.seed(7)

    # split into input (X) and output (Y) variables
    X = []
    Y = []
    count = 0

    while count < 10000:
        count += 1
        X += [count / 10000]
        numpy.random.seed(count)
        #Y += [numpy.random.randint(1, 101) / 100]
        Y += [(count + 1) / 100]
    print(str(X) + ' ' + str(Y))
    X = np.array(X)
    Y = np.array(Y)
    # create model
    model = Sequential()
    model.add(Dense(50, input_dim=1, activation='relu'))
    model.add(Dense(50,  activation='relu'))
    model.add(Dense(1, activation='linear'))

    # Compile model
    model.compile(loss='mse', optimizer='adam')

    # Fit the model
    model.fit(X, Y, epochs=150, batch_size=128, validation_split = 0.1)

    # evaluate the model
    scores = model.evaluate(X, Y)
    return scores
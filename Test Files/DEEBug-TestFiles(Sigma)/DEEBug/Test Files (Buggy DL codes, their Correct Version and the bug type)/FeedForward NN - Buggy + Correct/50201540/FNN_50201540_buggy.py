def main(model_name):
    import tensorflow as tf
    from tensorflow.keras.datasets import mnist
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import Dense
    from sklearn.model_selection import train_test_split

    (X_train, y_train), (X_test, y_test) = mnist.load_data()

    X_train = X_train[y_train == 6]
    y_train = y_train[y_train == 6]
    X_test = X_test[y_test == 6]
    y_test = y_test[y_test == 6]

    X_train = X_train.reshape(X_train.shape[0], -1) / 255.0
    X_test = X_test.reshape(X_test.shape[0], -1) / 255.0

    X_train, X_val, y_train, y_val = train_test_split(X_train, y_train, test_size=0.2, random_state=42)

    model = Sequential([
        Dense(392, kernel_initializer='normal', input_dim=784, activation='relu'),
        Dense(196, kernel_initializer='normal', activation='relu'),
        Dense(98, kernel_initializer='normal', activation='relu'),
        Dense(1, activation='sigmoid')
    ])

    model.compile(loss='binary_crossentropy', optimizer='adam', metrics=['accuracy'])
    model.summary()

    model.fit(X_train, y_train, epochs=10, batch_size=50, validation_data=(X_val, y_val), verbose=1)

    score = model.evaluate(X_test, y_test, verbose=0)
    return score
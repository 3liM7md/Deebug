import numpy as np
import tensorflow.keras as keras

def load_norm_data():
    ## load basic mnist
    (x_train, y_train), (x_test, y_test) = keras.datasets.mnist.load_data()
    train_images = np.zeros((*x_train.shape, 3)) # orig shape: (60 000, 28, 28, 1) -> rgb shape: (60 000, 28, 28, 3)
    for num in range(x_train.shape[0]):
        rgb = np.random.randint(3) 
        train_images[num, ..., rgb] = x_train[num]/255
    return train_images, keras.utils.to_categorical(y_train, 10)

# Load and preprocess data
train_images, train_numbers = load_norm_data()

# Define the model
model = keras.Sequential()
model.add(keras.layers.Conv2D(64, kernel_size=(3,3), padding='same', activation='relu'))
model.add(keras.layers.MaxPool2D(pool_size=(2,2)))
model.add(keras.layers.Conv2D(64, kernel_size=(3,3), padding='same', activation='relu'))
model.add(keras.layers.MaxPool2D(pool_size=(2,2), padding='same'))
model.add(keras.layers.Flatten())
model.add(keras.layers.Dense(10))
model.add(keras.layers.Softmax())

input_shape = train_images.shape
model.build(input_shape)

model.compile(optimizer='rmsprop', loss='categorical_crossentropy', metrics=['accuracy'])
model.summary()

model.fit(train_images, train_numbers, batch_size=1024, epochs=25)
model.save("FNN_72965428_Correct.h5")
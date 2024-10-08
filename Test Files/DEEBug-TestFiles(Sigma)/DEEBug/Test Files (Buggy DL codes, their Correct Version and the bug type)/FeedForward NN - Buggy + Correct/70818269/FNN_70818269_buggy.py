import tensorflow as tf
from tensorflow.keras.datasets import cifar10
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Dropout, Flatten, Dense
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.callbacks import EarlyStopping
import cv2

# Load CIFAR-10 dataset
(x_train, y_train), (x_test, y_test) = cifar10.load_data()

# Convert images to grayscale
x_train = tf.image.rgb_to_grayscale(x_train)
x_train = tf.image.convert_image_dtype(x_train, tf.float32)
x_test = tf.image.rgb_to_grayscale(x_test)
x_test = tf.image.convert_image_dtype(x_test, tf.float32)

# Normalize pixel values to be between 0 and 1
x_train = x_train / 255.0
x_test = x_test / 255.0

# Splitting the training set into training and validation sets
validation_split = 0.1
validation_samples = int(len(x_train) * validation_split)
x_validation = x_train[:validation_samples]
y_validation = y_train[:validation_samples]
x_train = x_train[validation_samples:]
y_train = y_train[validation_samples:]

# Creating ImageDataGenerator for data augmentation
dataGen = ImageDataGenerator(width_shift_range=0.1,
                             height_shift_range=0.1,
                             zoom_range=0.1,
                             rotation_range=10)

# Applying augmentation to the training data
dataGen.fit(x_train)

# Convert labels to categorical
noOfClasses = 10  # CIFAR-10 has 10 classes
y_train = to_categorical(y_train, noOfClasses)
y_test = to_categorical(y_test, noOfClasses)
y_validation = to_categorical(y_validation, noOfClasses)


# Creating the model
model = Sequential()
model.add(Conv2D(input_shape=(32, 32, 1), filters=8, kernel_size=(5, 5), activation="relu", padding="same"))
model.add(MaxPooling2D(pool_size=(2, 2)))

model.add(Conv2D(filters=8, kernel_size=(3, 3), activation="relu", padding="same"))
model.add(MaxPooling2D(pool_size=(2, 2)))

model.add(Dropout(0.2))
model.add(Flatten())
model.add(Dense(units=256, activation="relu"))
model.add(Dropout(0.2))
model.add(Dense(units=noOfClasses, activation="softmax"))

model.compile(loss="categorical_crossentropy", optimizer="Adam", metrics=["accuracy"])

batch_size = 250

# Training the model
hist = model.fit_generator(dataGen.flow(x_train, y_train, batch_size=batch_size),
                           validation_data=(x_validation, y_validation),
                           epochs=15, steps_per_epoch=x_train.shape[0] // batch_size, shuffle=1)

# Evaluate the model on test data
test_loss, test_acc = model.evaluate(x_test, y_test, verbose=2)
print("\nTest accuracy:", test_acc)

model.save("FFNN_70818269_buggy.h5")
print("Model saved to disk.")
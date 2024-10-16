import numpy as np
import tensorflow as tf
from tensorflow.keras.callbacks import ModelCheckpoint, ReduceLROnPlateau, EarlyStopping

def load_dataset(dataset_path):
    # Dummy implementation: Generate random images and masks
    train_images = np.random.rand(100, 64, 64, 3)  # Assuming 100 training images of size 64x64x3
    train_masks = np.random.randint(0, 2, size=(100, 64, 64))  # Random binary masks for training images
    val_images = np.random.rand(20, 64, 64, 3)  # Assuming 20 validation images of size 64x64x3
    val_masks = np.random.randint(0, 2, size=(20, 64, 64))  # Random binary masks for validation images
    return (train_images, train_masks), (val_images, val_masks)

def build_unet(input_shape):
    inputs = tf.keras.layers.Input(input_shape)
    
    # Dummy implementation: Just a simple convolutional layer for demonstration
    conv1 = tf.keras.layers.Conv2D(64, 3, activation='relu', padding='same')(inputs)
    conv2 = tf.keras.layers.Conv2D(64, 3, activation='relu', padding='same')(conv1)
    outputs = tf.keras.layers.Conv2D(1, 1, activation='sigmoid')(conv2)  # Assuming binary segmentation
    
    model = tf.keras.Model(inputs, outputs)
    return model

def tf_dataset(images, masks, batch):
    dataset = tf.data.Dataset.from_tensor_slices((images, masks))
    dataset = dataset.shuffle(buffer_size=1000)
    dataset = dataset.batch(batch)
    dataset = dataset.prefetch(buffer_size=tf.data.experimental.AUTOTUNE)
    return dataset

if __name__ == "__main__":
    """ Hyperparamaters """
    dataset_path = "building-segmentation"
    input_shape = (64, 64, 3)
    batch_size = 20
    model = 3
    epochs = 5
    res = 64
    lr = 1e-3

    """ Load the dataset """
    (train_images, train_masks), (val_images, val_masks) = load_dataset(dataset_path)

    train_dataset = tf_dataset(train_images, train_masks, batch=batch_size)
    val_dataset = tf_dataset(val_images, val_masks, batch=batch_size)

    model = build_unet(input_shape)

    model.compile(
        loss="binary_crossentropy",
        optimizer=tf.keras.optimizers.Adam(lr),
        metrics=[
            tf.keras.metrics.MeanIoU(num_classes=2),
            tf.keras.metrics.IoU(num_classes=2, target_class_ids=[0]),
            tf.keras.metrics.Recall(),
            tf.keras.metrics.Precision()
        ]
    )

    callbacks = [
        ModelCheckpoint(f"unet_models/unet_{epochs}_epochs_{res}.h5", monitor="val_loss", verbose=1),
        ReduceLROnPlateau(monitor="val_loss", patience=10, factor=0.1, verbose=1),
        EarlyStopping(monitor="val_loss", patience=10)
    ]

    train_steps = len(train_images)//batch_size
    if len(train_images) % batch_size != 0:
        train_steps += 1

    test_steps = len(val_images)//batch_size
    if len(val_images) % batch_size != 0:
        test_steps += 1

    history = model.fit(
        train_dataset,
        validation_data=val_dataset,
        epochs=epochs,
        steps_per_epoch=train_steps,
        validation_steps=test_steps,
        callbacks=callbacks
    )

    # Print training history
    print(history.history)
model.save('FNN_70848143_buggy.h5')
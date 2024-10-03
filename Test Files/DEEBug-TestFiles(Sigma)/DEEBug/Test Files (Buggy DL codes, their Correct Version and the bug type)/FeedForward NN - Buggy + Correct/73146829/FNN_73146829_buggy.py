def main(model_name):
    import numpy as np
    from tensorflow.keras.layers import Input, Conv1D, BatchNormalization, Dropout, MaxPooling1D, Flatten, Dense, Concatenate
    from tensorflow.keras.models import Model

    # Creating dummy data
    num_samples = 1000
    input_shape = (1000, 1)  # Assuming train_vector1 shape is (num_samples, 100, 1)
    num_classes = 10

    train_vector1 = np.random.rand(num_samples, *input_shape)

    # Define model architecture
    model1 = Input((train_vector1.shape[1:]))

    # First Part
    model1 = Conv1D(200, kernel_size=100, activation="relu")(model1)
    model1 = BatchNormalization()(model1)
    model1 = Dropout(0.2)(model1)

    model1 = Conv1D(200, kernel_size=100, activation="relu")(model1)
    model1 = BatchNormalization()(model1)
    model1 = Dropout(0.2)(model1)

    model1 = Conv1D(200, kernel_size=100, activation="relu")(model1)
    model1 = BatchNormalization()(model1)
    model1 = Dropout(0.2)(model1)

    model1 = MaxPooling1D()(model1)
    model1 = Flatten()(model1)

    # Second Part
    model2 = Input((train_vector1.shape[1:]))
    model2 = Conv1D(200, kernel_size=100, activation="relu")(model2)
    model2 = BatchNormalization()(model2)
    model2 = Dropout(0.2)(model2)

    model2 = Conv1D(200, kernel_size=100, activation="relu")(model2)
    model2 = BatchNormalization()(model2)
    model2 = Dropout(0.2)(model2)

    model2 = Conv1D(200, kernel_size=100, activation="relu")(model2)
    model2 = BatchNormalization()(model2)
    model2 = Dropout(0.2)(model2)

    model2 = MaxPooling1D()(model2)
    model2 = Flatten()(model2)

    # Third Part
    model3 = Input((train_vector1.shape[1:]))
    model3 = Conv1D(200, kernel_size=100, activation="relu")(model3)
    model3 = BatchNormalization()(model3)
    model3 = Dropout(0.2)(model3)

    model3 = Conv1D(200, kernel_size=100, activation="relu")(model3)
    model3 = BatchNormalization()(model3)
    model3 = Dropout(0.2)(model3)

    model3 = Conv1D(200, kernel_size=100, activation="relu")(model3)
    model3 = BatchNormalization()(model3)
    model3 = Dropout(0.2)(model3)

    model3 = MaxPooling1D()(model3)
    model3 = Flatten()(model3)

    concat_model = Concatenate()([model1, model2, model3])

    output = Dense(num_classes, activation='sigmoid')(concat_model)

    model = Model(inputs=Input((train_vector1.shape[1:])), outputs=output)

    model.fit(train_vector1, np.zeros((num_samples, num_classes)), epochs=5, batch_size=32)
    score = model.evalute(train_vector1)
    return score
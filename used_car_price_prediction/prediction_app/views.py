from django.shortcuts import render
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
import pandas as pd
import numpy as np
import json
import joblib
import os

# Create your views here.
# LOAD MODEL 
RF = joblib.load(os.path.join(settings.BASE_DIR, 'prediction_app', 'model_ml/rf_used_car.joblib'))
KNN = joblib.load(os.path.join(settings.BASE_DIR, 'prediction_app', 'model_ml/knn_used_car.joblib'))
LR = joblib.load(os.path.join(settings.BASE_DIR, 'prediction_app', 'model_ml/lr_used_car.joblib'))

# LOAD BỘ TIỀN XỬ LÝ
OHE = joblib.load(os.path.join(settings.BASE_DIR, 'prediction_app', 'model_ml/onehot.joblib'))
OE = joblib.load(os.path.join(settings.BASE_DIR, 'prediction_app', 'model_ml/ordinal.joblib'))
TE = joblib.load(os.path.join(settings.BASE_DIR, 'prediction_app', 'model_ml/target.joblib'))
SC = joblib.load(os.path.join(settings.BASE_DIR, 'prediction_app', 'model_ml/sc.joblib'))
OE_COLS = ['Assembly', 'Transmission Type', 'Registration Status']
OHE_COLS = ['Engine Type', 'Body Type']
TE_COLS = ['Company Name', 'Model Name', 'Color']
SC_COLS = ['Company Name', 'Model Name','Model Year', 'Mileage', 'Engine Capacity', 'Color']

def home(request):
    return render(request, "main.html")

@csrf_exempt
def predict(request):
    data_json = json.loads(request.body)
    if data_json.get('ml_model') == 'rf':
        model = RF
    elif data_json.get('ml_model') == 'knn':
        model = KNN
    else:
        model = LR
    data = dict()
    # Tạo dataframe dữ liệu
    data['Company Name'] = data_json.get('company_name')
    data['Model Name'] = data_json.get('model_name')
    data['Model Year'] = data_json.get('model_year')
    data['Mileage'] = data_json.get('mileage')
    data['Engine Type'] = data_json.get('engine_type')
    data['Engine Capacity'] = data_json.get('engine_capacity')
    data['Color'] = data_json.get('color')
    data['Assembly'] = data_json.get('assembly')
    data['Body Type'] = data_json.get('body_type')
    data['Transmission Type'] = data_json.get('transmission_type')
    data['Registration Status'] = data_json.get('registration_status')
    data = pd.DataFrame([data])

    # Mã hóa dữ liệu
    data[OE_COLS] = OE.transform(data[OE_COLS])

    cols_encoded = OHE.transform(data[OHE_COLS])
    cols_df = pd.DataFrame(cols_encoded, columns=OHE.get_feature_names_out(), index=data.index)
    data = pd.concat([data, cols_df], axis=1)
    data = data.drop(columns=OHE_COLS)

    data = TE.transform(data)
    
    data['Mileage'] = np.log10(data['Mileage'])
    data[SC_COLS] = SC.transform(data[SC_COLS])

    result = model.predict(data)[0]
    return JsonResponse({'price':result})
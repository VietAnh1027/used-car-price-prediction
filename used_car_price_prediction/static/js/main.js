const carModels = {
  'Toyota': ['Allion', 'Alphard', 'Altezza', 'Aqua', 'Auris', 'Avanza', 'Aygo', 'B', 'Belta', 'C-HR', 'Caldina', 'Cami', 'Camry', 'Corolla', 'Corona', 'Crown', 'Duet', 'Estima', 'Fortuner', 'Hiace', 'Hilux', 'ISIS', 'IST', 'Land', 'Mark', 'Noah', 'Passo', 'Pixis', 'Platz', 'Porte', 'Prado', 'Premio', 'Prius', 'Probox', 'Ractis', 'Rav4', 'Rumion', 'Rush', 'Sienta', 'Starlet', 'Succeed', 'Surf', 'Vanguard', 'Vitz', 'Voxy', 'Wish', 'iQ'],
  'Suzuki': ['APV', 'Alto', 'Baleno', 'Bolan', 'Celerio', 'Cervo', 'Ciaz', 'Cultus', 'FX', 'Hustler', 'Jimny', 'Kei', 'Khyber', 'Kizashi', 'Liana', 'MR', 'Margalla', 'Mehran', 'Palette', 'Potohar', 'Solio', 'Splash', 'Swift', 'Sx4', 'Vitara', 'Wagon'],
  'Honda': ['Accord', 'Acty', 'CR-V', 'City', 'Civic', 'Cross', 'Fit', 'Freed', 'Grace', 'HR-V', 'Insight', 'Life', 'N', 'Stream', 'Thats', 'Vamos', 'Vezel', 'Zest'],
  'Mitsubishi': ['EK', 'Ek', 'Galant', 'I', 'L300', 'Lancer', 'Minica', 'Mirage', 'Outlander', 'Pajero'],
  'Nissan': ['Blue', 'Bluebird', 'Cefiro', 'Clipper', 'Dayz', 'Juke', 'Latio', 'March', 'Moco', 'Note', 'Otti', 'Patrol', 'Pino', 'Roox', 'Skyline', 'Sunny', 'Terrano', 'Tiida', 'X'],
  'Daihatsu': ['Bego', 'Boon', 'Cast', 'Charade', 'Cuore', 'Esse', 'Hijet', 'Mira', 'Move', 'Sonica', 'Tanto', 'Terios', 'Wake'],
  'Audi': ['A3', 'A4', 'A5', 'A6', 'A7', 'Q2', 'Q3', 'Q7'],
  'Chevrolet': ['Aveo', 'Exclusive', 'Joy', 'Optra'],
  'Mercedes': ['Benz'],
  'Hyundai': ['Coupe', 'Excel', 'Santro'],
  'Daewoo': ['Racer'],
  'BMW': ['3', '5', '7', 'X1', 'X3', 'X5', 'X6'],
  'FAW': ['Sirius', 'V2', 'X-PV'],
  'Range': ['Rover'],
  'DFSK': ['C37', 'Convoy', 'Glory'],
  'KIA': ['Picanto', 'Pride', 'Spectra', 'Sportage'],
  'Lexus': ['CT200h', 'LX', 'RX'],
  'United': ['Bravo'],
  'SsangYong': ['Stavic'],
  'Mazda': ['Axela', 'Azwagon', 'Carol', 'Familia', 'Flair', 'Scrum'],
  'Subaru': ['Dias', 'Impreza', 'Justy', 'Pleo', 'Stella'],
  'Porsche': ['Cayenne', 'Macan', 'Panamera'],
  'Chery': ['QQ'],
  'Fiat': ['Uno'],
  'Land': ['Rover'],
  'MINI': ['Cooper'],
  'Hummer': ['H2'],
  'Jeep': ['CJ', 'Wrangler'],
  'Jaguar': ['XF'],
  'Adam': ['Revo'],
  'Volvo': ['S40']
};

const companySelect = document.getElementById('companySelect');
const modelSelect = document.getElementById('modelSelect');
const modelYearInput = document.getElementById('modelYear');

function setYearLimit(){
    const curretYear = new Date().getFullYear();
    modelYearInput.setAttribute('max', curretYear);
}

function displayCompanySelect(){
    const companies = Object.keys(carModels);
    companies.forEach(company => {
        const option = document.createElement('option');
        option.value = company;
        option.textContent = company;
        companySelect.appendChild(option);
    });
    setYearLimit()
}

function displayModelSelect(){
    const selectedCompany = companySelect.value;
    modelSelect.innerHTML = '<option value="" disabled selected>Chọn dòng xe</option>';
    modelSelect.disabled = true;

    if(selectedCompany && carModels[selectedCompany]){
        const models = carModels[selectedCompany];
        models.forEach(model => {
            const option = document.createElement('option');
            option.innerHTML = model;
            option.value = model;
            modelSelect.append(option);
        })
        modelSelect.disabled = false;
    }
}

companySelect.addEventListener('change', displayModelSelect)

document.addEventListener('DOMContentLoaded', displayCompanySelect)

document.getElementById('predictionForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    // UI Handling
    const overlay = document.getElementById('resultOverlay');
    const loader = document.getElementById('loader');
    const loadingText = document.getElementById('loadingText');
    const resultContent = document.getElementById('resultContent');

    overlay.classList.add('active');
    loader.style.display = 'inline-block';
    loadingText.style.display = 'block';
    resultContent.style.display = 'none';

    // Data Collection
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());
    
    // Format numbers
    data.model_year = parseInt(data.model_year);
    data.mileage = parseInt(data.mileage);
    data.engine_capacity = parseInt(data.engine_capacity);
    console.log(JSON.stringify(data))
    try {
        const response = await fetch('http://127.0.0.1:8000/predict/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        console.log(result.price)
        const price = 10 ** result.price;

        // Display Result
        const formatter = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'USD' });
        document.getElementById('finalPrice').innerText = formatter.format(price);

        // UI Switch
        loader.style.display = 'none';
        loadingText.style.display = 'none';
        resultContent.style.display = 'block';

    } catch (error) {
        console.error(error);
        loadingText.innerText = "Có lỗi xảy ra. Vui lòng thử lại.";
        loader.style.display = 'none';
    }
});

function resetForm() {
    document.getElementById('resultOverlay').classList.remove('active');
    document.getElementById('predictionForm').reset();
}

document.getElementById('reset').addEventListener('click', resetForm)
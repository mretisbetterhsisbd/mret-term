
function createMainGUI(deviceType) {
    const existingGui = document.getElementById('uiverseGui');
    if (existingGui) existingGui.remove();
    
    const styleElement = document.createElement('style');
    styleElement.textContent = `
        #uiverseGui {
            position: fixed;
            padding: 1em;
            background: #f0f0f0;
            border-radius: 0.8em;
            box-shadow: 4px 4px 12px #c5c5c5, -4px -4px 12px #ffffff;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 15px;
            user-select: none;
        }
        #uiverseGui .header {
            width: 100%;
            height: 5px;
            display: flex;
            justify-content: flex-end;
            align-items: center;
            cursor: move;
            margin-bottom: 0;
            user-select: none;
        }
        #uiverseGui .closeBtn {
            cursor: pointer;
            font-weight: bold;
            font-size: 12px;
            line-height: 12px;
            background: transparent;
            border: none;
            padding: 0;
            margin: 0;
        }
        #uiverseGui .title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 10px;
            user-select: none;
        }
        #uiverseGui button.uiverseBtn {
            color: #090909;
            padding: 0.5em 1.5em;
            font-size: 16px;
            border-radius: 0.5em;
            background: #e8e8e8;
            cursor: pointer;
            border: 1px solid #e8e8e8;
            transition: all 0.3s;
            box-shadow: 6px 6px 12px #c5c5c5, -6px -6px 12px #ffffff;
            display: block;
            user-select: none;
        }
        #uiverseGui button.uiverseBtn:hover {
            border: 1px solid white;
        }
        #uiverseGui button.uiverseBtn:active {
            box-shadow: 4px 4px 12px #c5c5c5, -4px -4px 12px #ffffff;
        }
        .device-label, .auto-label {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 5px;
            user-select: none;
        }
        .checkbox-apple {
            position: relative;
            width: 50px;
            height: 25px;
            margin: 0;
            user-select: none;
        }
        .checkbox-apple label {
            position: absolute;
            top: 0;
            left: 0;
            width: 50px;
            height: 25px;
            border-radius: 50px;
            background: linear-gradient(to bottom, #b3b3b3, #e6e6e6);
            cursor: pointer;
            transition: all 0.3s ease;
            user-select: none;
        }
        .checkbox-apple label:after {
            content: '';
            position: absolute;
            top: 1px;
            left: 1px;
            width: 23px;
            height: 23px;
            border-radius: 50%;
            background-color: #fff;
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
            transition: all 0.3s ease;
            user-select: none;
        }
        .checkbox-apple input[type="checkbox"]:checked + label {
            background: linear-gradient(to bottom, #4cd964, #5de24e);
        }
        .checkbox-apple input[type="checkbox"]:checked + label:after {
            transform: translateX(25px);
        }
        .checkbox-apple label:hover {
            background: linear-gradient(to bottom, #b3b3b3, #e6e6e6);
        }
        .checkbox-apple label:hover:after {
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
        }
    `;
    document.head.appendChild(styleElement);
    
    const guiContainer = document.createElement('div');
    guiContainer.id = 'uiverseGui';
    
    const header = document.createElement('div');
    header.className = 'header';
    
    const closeButton = document.createElement('button');
    closeButton.textContent = '×';
    closeButton.className = 'closeBtn';
    closeButton.onclick = () => guiContainer.remove();
    header.appendChild(closeButton);
    guiContainer.appendChild(header);
    
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = 'Term Client';
    guiContainer.appendChild(title);
    
    if (deviceType === 'Mobile') {
        const autoLabel = document.createElement('div');
        autoLabel.className = 'device-label';
        autoLabel.textContent = 'Auto Mode';
        guiContainer.appendChild(autoLabel);
        
        const checkboxContainer = document.createElement('div');
        checkboxContainer.className = 'checkbox-apple';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = 'appleCheckbox';
        checkbox.style.opacity = '0';
        checkbox.style.width = '0';
        checkbox.style.height = '0';
        checkbox.style.position = 'absolute';
        checkbox.style.pointerEvents = 'none';
        
        const checkboxLabel = document.createElement('label');
        checkboxLabel.htmlFor = 'appleCheckbox';
        checkboxContainer.appendChild(checkbox);
        checkboxContainer.appendChild(checkboxLabel);
        guiContainer.appendChild(checkboxContainer);
        
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                console.log('🔗 Checkbox ON - Creating Ison bridge...');
                let isonElement = document.getElementById('Ison');
                if (!isonElement) {
                    isonElement = document.createElement('iframe');
                    isonElement.id = 'Ison';
                    isonElement.style.display = 'none';
                    isonElement.dataset.autoMode = 'true';
                    isonElement.dataset.timestamp = Date.now();
                    document.body.appendChild(isonElement);
                    console.log('✅ Ison bridge created by GUI');
                }
            } else {
                console.log('🔗 Checkbox OFF - Removing Ison bridge...');
                const isonElement = document.getElementById('Ison');
                if (isonElement) {
                    isonElement.remove();
                    console.log('✅ Ison bridge removed by GUI');
                }
            }
        });
        
        setInterval(() => {
            const isonElement = document.getElementById('Ison');
            const shouldBeChecked = isonElement && isonElement.dataset.autoMode === 'true';
            if (checkbox.checked !== shouldBeChecked) {
                checkbox.checked = shouldBeChecked;
            }
        }, 10);
        
        const onceButton = document.createElement('button');
        onceButton.textContent = 'Once';
        onceButton.className = 'uiverseBtn';
        onceButton.onclick = () => {
            console.log('Computer clicked!');
            if (typeof window.processQuestion === 'function') {
                window.processQuestion();
            } else {
                alert('Gemini Helper script not loaded!');
            }
        };
        guiContainer.appendChild(onceButton);
        
        const buttons = [onceButton];
        let maxWidth = 0;
        buttons.forEach(btn => maxWidth = Math.max(maxWidth, btn.offsetWidth));
        buttons.forEach(btn => btn.style.minWidth = maxWidth + 'px');
        
    } else {
        const deviceLabel = document.createElement('div');
        deviceLabel.className = 'auto-label';
        deviceLabel.textContent = 'Choose your device';
        guiContainer.appendChild(deviceLabel);
        
        const deviceOptions = ['Mobile', 'Computer'];
        const buttons = [];
        
        deviceOptions.forEach(device => {
            const button = document.createElement('button');
            button.textContent = device;
            button.className = 'uiverseBtn';
            button.onclick = () => {
                if (device === 'Mobile') {
                    createMainGUI('Mobile');
                } else {
                    alert('Computer clicked!');
                }
            };
            guiContainer.appendChild(button);
            buttons.push(button);
        });
        
        let maxWidth = 0;
        buttons.forEach(btn => maxWidth = Math.max(maxWidth, btn.offsetWidth));
        buttons.forEach(btn => btn.style.minWidth = maxWidth - 5 + 'px');
    }
    
    document.body.appendChild(guiContainer);
    
    const rect = guiContainer.getBoundingClientRect();
    guiContainer.style.left = (window.innerWidth - rect.width) / 2 + 'px';
    guiContainer.style.top = (window.innerHeight - rect.height) / 2 + 'px';
    
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;
    
    guiContainer.addEventListener('mousedown', event => {
        if (!event.target.closest('button') && !event.target.closest('input') && !event.target.closest('label')) {
            isDragging = true;
            const rect = guiContainer.getBoundingClientRect();
            offsetX = event.clientX - rect.left;
            offsetY = event.clientY - rect.top;
            event.preventDefault();
        }
    });
    
    document.addEventListener('mousemove', event => {
        if (isDragging) {
            guiContainer.style.left = event.clientX - offsetX + 'px';
            guiContainer.style.top = event.clientY - offsetY + 'px';
        }
    });
    
    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
}

createMainGUI();
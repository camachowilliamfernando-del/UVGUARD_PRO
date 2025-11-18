// Configuración de navegación entre secciones
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    console.log('Configurando navegación...');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            console.log('Intentando navegar a:', targetId);
            
            // Remover clase activa de todos los enlaces
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Agregar clase activa al enlace clickeado
            this.classList.add('active');
            
            // Ocultar todas las secciones
            sections.forEach(section => {
                section.classList.remove('active');
            });
            
            // Mostrar la sección correspondiente
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
                console.log('Sección activada:', targetId);
                
                // Scroll suave al inicio
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            } else {
                console.error('Sección no encontrada:', targetId);
            }
        });
    });
    
    // Configurar navegación del footer
    const footerLinks = document.querySelectorAll('.footer-links a');
    footerLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const navLink = document.querySelector(`.nav-link[href="#${targetId}"]`);
            if (navLink) {
                navLink.click();
            }
        });
    });
}

// Configuración del formulario de pedidos con EmailJS
function setupOrderForm() {
    const orderForm = document.getElementById('order-form');
    const formMessages = document.getElementById('form-messages');

    if (!orderForm) return;

    // Inicializar EmailJS con tu Public Key
    console.log('Inicializando EmailJS...');
    emailjs.init("vxIYvxr4cGQGVYQ_j");

    // Validación en tiempo real
    setupFormValidation();

    orderForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!validateForm()) {
            showFormMessage('Por favor, completa todos los campos obligatorios correctamente.', 'error');
            return;
        }

        const submitButton = orderForm.querySelector('button[type="submit"]');
        const originalText = submitButton.innerHTML;
        
        // Mostrar estado de carga
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
        submitButton.disabled = true;

        try {
            const formData = new FormData(orderForm);
            const data = Object.fromEntries(formData);

            console.log('Datos del formulario:', data);

            // Enviar con EmailJS - Usar la función simple para debugging
            const response = await sendWithEmailJSSimple(data);

            if (response.success) {
                showFormMessage('¡Solicitud enviada con éxito! Te contactaremos dentro de 24-48 horas.', 'success');
                orderForm.reset();
                resetFormValidation();
                
                // Scroll suave al mensaje de éxito
                document.getElementById('form-messages').scrollIntoView({ 
                    behavior: 'smooth' 
                });
            } else {
                throw new Error(response.message || 'Error al enviar el formulario');
            }
        } catch (error) {
            console.error('Error en el formulario:', error);
            showFormMessage('Error al enviar la solicitud: ' + error.message, 'error');
        } finally {
            // Restaurar botón
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
        }
    });

    // Limpiar mensajes al cambiar campos
    orderForm.addEventListener('input', function() {
        clearFormMessages();
    });
}

// Función SIMPLE para enviar con EmailJS - PARA DEBUGGING
async function sendWithEmailJSSimple(data) {
    try {
        const templateParams = {
            name: data.nombre,
            time: new Date().toLocaleString('es-ES'),
            message: `
NUEVA SOLICITUD UV GUARD PRO

Cliente: ${data.nombre}
Email: ${data.email}
Teléfono: ${data.telefono || 'No proporcionado'}
Organización: ${data.organizacion || 'No proporcionada'}

SOLICITUD:
• Tipo: ${data.tipo_organizacion}
• Cantidad: ${data.cantidad} sistemas
• Uso: ${data.uso_previsto}

UBICACIÓN:
${data.direccion || 'No proporcionada'}
${data.ciudad || ''} ${data.pais || ''}

MENSAJE:
${data.mensaje || 'Sin mensaje adicional'}

Fecha: ${new Date().toLocaleString('es-ES')}
            `.trim(),
            email: data.email,
            telefono: data.telefono || 'No proporcionado',
            from_name: data.nombre,
            from_email: data.email,
            reply_to: data.email
        };

        console.log('📧 Enviando email con params:', templateParams);

        // ENVÍO PRINCIPAL - Template ACTUALIZADO
        const response = await emailjs.send(
            'service_g4v0dzp',
            'template_05x5jq2',  // Template ID ACTUALIZADO
            templateParams
        );

        console.log('✅ EmailJS response:', response);
        
        return { 
            success: true, 
            message: 'Solicitud enviada correctamente',
            status: response.status,
            text: response.text
        };
        
    } catch (error) {
        console.error('❌ EmailJS error:', error);
        
        // Información detallada del error
        let errorMessage = 'Error al enviar el email';
        if (error.text) {
            errorMessage = error.text;
        } else if (error.status) {
            errorMessage = `Error ${error.status}: No se pudo conectar con el servicio`;
        }
        
        return { 
            success: false, 
            message: errorMessage,
            status: error.status,
            details: error
        };
    }
}

// Función COMPLETA para cuando la simple funcione
async function sendWithEmailJSComplete(data) {
    try {
        const mensajeCompleto = `
NUEVA SOLICITUD - UV GUARD PRO

INFORMACIÓN PERSONAL:
• Nombre: ${data.nombre}
• Email: ${data.email}
• Teléfono: ${data.telefono || 'No proporcionado'}
• Organización: ${data.organizacion || 'No proporcionada'}

DETALLES DE LA SOLICITUD:
• Tipo de Organización: ${data.tipo_organizacion}
• Cantidad de Sistemas: ${data.cantidad}

UBICACIÓN:
• Dirección: ${data.direccion || 'No proporcionada'}
• Ciudad: ${data.ciudad || 'No proporcionada'}
• País: ${data.pais || 'No proporcionado'}

USO PREVISTO:
${data.uso_previsto}

MENSAJE ADICIONAL:
${data.mensaje || 'No hay mensaje adicional'}

INFORMACIÓN ADICIONAL:
• Newsletter: ${data.newsletter ? 'SÍ' : 'NO'}
• Términos Aceptados: ${data.terminos ? 'SÍ' : 'NO'}
• Fecha: ${new Date().toLocaleString('es-ES')}
        `.trim();

        const templateParams = {
            name: data.nombre,
            time: new Date().toLocaleString('es-ES'),
            message: mensajeCompleto,
            email: data.email,
            telefono: data.telefono || 'No proporcionado',
            organizacion: data.organizacion || 'No proporcionada',
            from_name: data.nombre,
            from_email: data.email,
            reply_to: data.email
        };

        console.log('Enviando email completo...', templateParams);

        const response = await emailjs.send(
            'service_g4v0dzp',
            'template_05x5jq2',  // Template ID ACTUALIZADO
            templateParams
        );

        console.log('✅ Email completo enviado:', response);
        return { success: true, message: 'Email enviado correctamente' };

    } catch (error) {
        console.error('❌ Error en email completo:', error);
        return { success: false, message: error.text || 'Error del servidor' };
    }
}

// Configurar validación en tiempo real
function setupFormValidation() {
    const form = document.getElementById('order-form');
    
    form.addEventListener('input', function(e) {
        const target = e.target;
        if (target.hasAttribute('required')) {
            validateField(target);
        }
    });

    form.addEventListener('change', function(e) {
        const target = e.target;
        if (target.hasAttribute('required')) {
            validateField(target);
        }
    });
}

// Validar campo individual
function validateField(field) {
    const errorElement = document.getElementById(`${field.id}-error`);
    
    if (!field.value.trim()) {
        showFieldError(field, 'Este campo es obligatorio');
        return false;
    }

    if (field.type === 'email' && !isValidEmail(field.value)) {
        showFieldError(field, 'Por favor ingresa un email válido');
        return false;
    }

    if (field.id === 'telefono' && field.value && !isValidPhone(field.value)) {
        showFieldError(field, 'Por favor ingresa un número de teléfono válido');
        return false;
    }

    clearFieldError(field);
    return true;
}

// Validar formulario completo
function validateForm() {
    const form = document.getElementById('order-form');
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });

    return isValid;
}

// Mostrar error en campo
function showFieldError(field, message) {
    const errorElement = document.getElementById(`${field.id}-error`);
    field.classList.add('error');
    field.classList.remove('success');
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

// Limpiar error de campo
function clearFieldError(field) {
    const errorElement = document.getElementById(`${field.id}-error`);
    field.classList.remove('error');
    field.classList.add('success');
    errorElement.classList.remove('show');
}

// Resetear validación del formulario
function resetFormValidation() {
    const form = document.getElementById('order-form');
    const errorMessages = form.querySelectorAll('.error-message');
    const fields = form.querySelectorAll('input, select, textarea');
    
    errorMessages.forEach(error => error.classList.remove('show'));
    fields.forEach(field => {
        field.classList.remove('error', 'success');
    });
}

// Mostrar mensajes del formulario
function showFormMessage(message, type) {
    const messagesDiv = document.getElementById('form-messages');
    messagesDiv.innerHTML = `
        <div class="message-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    messagesDiv.className = `form-messages ${type} show`;
    
    setTimeout(() => {
        messagesDiv.classList.remove('show');
    }, 8000);
}

// Limpiar mensajes del formulario
function clearFormMessages() {
    const messagesDiv = document.getElementById('form-messages');
    messagesDiv.classList.remove('show');
}

// Validar email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validar teléfono (formato básico)
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
}

// Efectos de animación
function setupAnimations() {
    const objectiveNumbers = document.querySelectorAll('.objective-number');
    objectiveNumbers.forEach(number => {
        number.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1) rotate(5deg)';
        });
        number.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    });
    
    const cards = document.querySelectorAll('.card, .feature-card, .component-item, .benefit-item, .audience-category');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            if (window.innerWidth > 768) {
                this.style.transform = 'translateY(-8px)';
                this.style.boxShadow = '0 12px 25px rgba(0, 0, 0, 0.15)';
            }
        });
        card.addEventListener('mouseleave', function() {
            if (window.innerWidth > 768) {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '';
            }
        });
    });
}

// Animación de aparición al hacer scroll
function setupScrollAnimations() {
    const animatedElements = document.querySelectorAll('.feature-card, .objective-item, .workflow-step, .component-item, .benefit-item, .audience-category');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });
    
    animatedElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// Barra de progreso de lectura
function setupReadingProgress() {
    const progressBar = document.createElement('div');
    progressBar.id = 'reading-progress';
    progressBar.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        height: 3px;
        background: linear-gradient(90deg, var(--celeste), var(--celeste-oscuro));
        width: 0%;
        z-index: 1000;
        transition: width 0.3s ease;
    `;
    document.body.appendChild(progressBar);
    
    window.addEventListener('scroll', () => {
        const winHeight = window.innerHeight;
        const docHeight = document.documentElement.scrollHeight;
        const scrollTop = window.pageYOffset;
        const scrollPercent = (scrollTop / (docHeight - winHeight)) * 100;
        progressBar.style.width = scrollPercent + '%';
    });
}

// Navegación por teclado
function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        const navLinks = document.querySelectorAll('.nav-link');
        const currentActive = document.querySelector('.nav-link.active');
        let currentIndex = Array.from(navLinks).indexOf(currentActive);
        
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            currentIndex = (currentIndex + 1) % navLinks.length;
            navLinks[currentIndex].click();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            currentIndex = (currentIndex - 1 + navLinks.length) % navLinks.length;
            navLinks[currentIndex].click();
        }
    });
}

// Mostrar notificación
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'var(--verde)' : 'var(--celeste)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        animation: slideIn 0.3s ease;
        max-width: 350px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Inicializar la aplicación
function initApp() {
    console.log('Iniciando aplicación UV Guard Pro...');
    
    // Agregar estilos de animación
    if (!document.querySelector('#animation-styles')) {
        const style = document.createElement('style');
        style.id = 'animation-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    setupNavigation();
    setupAnimations();
    setupScrollAnimations();
    setupReadingProgress();
    setupKeyboardNavigation();
    setupOrderForm();
    
    // Mostrar mensaje de bienvenida
    setTimeout(() => {
        showNotification('Bienvenido a UV Guard Pro - Sistema de Monitoreo Ambiental');
    }, 1000);
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
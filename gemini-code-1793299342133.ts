import React, { useState } from 'react';

export const FormularioEstatico = () => {
  // Estado rígido: Definimos explícitamente cada propiedad desde el inicio
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    tipoCliente: 'personal',
    rfc: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Datos enviados:', formData);
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: '20px', border: '1px solid #ccc' }}>
      <h2>Formulario Normal (Estático)</h2>
      
      {/* CAMPO HARDCODEADO 1: Nombre */}
      <div style={{ marginBottom: '10px' }}>
        <label>Nombre Completo:</label>
        <input
          type="text"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
        />
      </div>

      {/* CAMPO HARDCODEADO 2: Email */}
      <div style={{ marginBottom: '10px' }}>
        <label>Correo Electrónico:</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />
      </div>

      {/* CAMPO HARDCODEADO 3: Tipo de Cliente */}
      <div style={{ marginBottom: '10px' }}>
        <label>Tipo de Cliente:</label>
        <select name="tipoCliente" value={formData.tipoCliente} onChange={handleChange}>
          <option value="personal">Personal</option>
          <option value="empresa">Empresa</option>
        </select>
      </div>

      {/* CONDICIONAL HARDCODEADA EN JSX */}
      {/* Para mostrar este campo, agregamos lógica IF explícita dentro del marcado HTML */}
      {formData.tipoCliente === 'empresa' && (
        <div style={{ marginBottom: '10px' }}>
          <label>RFC / ID Fiscal de la Empresa:</label>
          <input
            type="text"
            name="rfc"
            value={formData.rfc}
            onChange={handleChange}
          />
        </div>
      )}

      <button type="submit">Enviar</button>
    </form>
  );
};
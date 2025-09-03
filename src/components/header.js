import React from "react";

type SearchBarProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    restaurant_name: string;
}

export default function SeachBar({ value, onChange, placeholder, restaurant_name}){
    return( 
        <header>
            <h1>{restaurant_name}</h1>
            <p>Faça seu pedido e envie pelo WhatsApp</p>
            <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder || "Buscar itens..."} />
          </header>
        );
}
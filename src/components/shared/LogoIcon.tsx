import React from "react";

export default function LogoIcon({ className, size = 24 }: { className?: string; size?: number }) {
    return (
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 32 32" 
            width={size} 
            height={size} 
            className={className}
            shapeRendering="geometricPrecision"
        >
            <path 
                d="M 8 8 L 24 8 L 24 13 L 18 13 L 15 19 L 19 19 L 13 27 L 15 16 L 11 16 L 13 13 L 8 13 Z" 
                fill="currentColor" 
            />
        </svg>
    );
}

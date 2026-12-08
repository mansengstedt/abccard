/**
 * Native dialogrutor (confirm/alert) kan inte stylas med CSS, så deras text görs om till versaler här,
 * precis som resten av gränssnittet (se text-transform i index.css).
 */
export const confirmUpper = (message: string) => window.confirm(message.toLocaleUpperCase('sv-SE'))
export const alertUpper = (message: string) => window.alert(message.toLocaleUpperCase('sv-SE'))

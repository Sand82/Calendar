import React, { useState } from "react";
import type { Event, EventTime } from "../Interfaces/Events";
import { getCurrentDate, getDaysOfWeek, getMonthsOfYear } from "../Utilities/dataHelpers";

const CalendaApp = () : React.JSX.Element => {
    const currentDate = getCurrentDate();
    const daysOwWeek = getDaysOfWeek();
    const monthsOfYear = getMonthsOfYear();

    const [currentMonth, setCurrentMonth] = useState<number>(currentDate.getMonth());
    const [currentYear, setCurrentYear] = useState<number>(currentDate.getFullYear());
    const [selectedDate, setSelectedDate] = useState<Date>(currentDate);
    const [showEventPopup, setShowEventPopup] = useState<boolean>(false);
    const [events, setEvents] = useState<Event[]>([]);
    const [eventText, setEventText] = useState<string>("");
    const [eventTime, setEventTime] = useState<EventTime>({hours: "00", minutes: "00"});
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

    const prevMonth = () : void => {
        setCurrentMonth(state => state === 0 ? 11 : state - 1);
        setCurrentYear(state => currentMonth === 0 ? state - 1 : state);
    }

    const nextMonth = () : void => {
        setCurrentMonth(state => state === 11 ? 0 : state + 1);
        setCurrentYear(state => currentMonth === 11 ? state + 1 : state);
    }

    const handleDayClick = (day: number) : void => {
        const clickedDate = new Date(currentYear, currentMonth, day);
        const today = new Date();    
        
        

        if (clickedDate >= today || isSameDate(clickedDate, today)) {
            setShowEventPopup(true);
            console.log("Here")
            setSelectedDate(clickedDate);
            setEventTime({hours: "00", minutes: "00"});
            setEventText("");
            setEditingEvent(null)
        }
    }

    const handleClosePopup = () : void => {
        setShowEventPopup(false);
    }

    const isSameDate = (dateOne: Date, dateTwo: Date) : boolean => {        
        return (
            dateOne.getFullYear() === dateTwo.getFullYear() &&
            dateOne.getMonth() === dateTwo.getMonth() &&
            dateOne.getDay() === dateTwo.getDay()
        )
    }  
       
    const handleEvenSubmit = () : void => {

        if (eventText.trim().length === 0) {
            return;
        }

        const newEvent: Event = {
            id: editingEvent ? editingEvent.id : Date.now().toString(),
            data: selectedDate,
            time: `${eventTime.hours.padStart(2, '0')}:${eventTime.minutes.padStart(2, '0')}`,
            text: eventText
        }

        let updatedEvent = [...events];

        if (editingEvent) {
            updatedEvent = updatedEvent.map(x => x.id === editingEvent.id ? newEvent : x);
        } else {
            updatedEvent.push(newEvent);
        }

        updatedEvent.sort((a, b) => a.data.getTime() - b.data.getTime());

        setEvents(updatedEvent);
        setEventTime({hours: "00", minutes: "00"});
        setEventText('');
        setShowEventPopup(false);
        setEditingEvent(null);
    }   

    const handleEditEvent = (e: Event) : void => {
        setSelectedDate(new Date(e.data));
        setEventTime({
            hours: e.time.split(":")[0],
            minutes: e.time.split(":")[1]
        });
        setEventText(e.text);
        setEditingEvent(e);
        setShowEventPopup(true);
    }

    const handleDeletEvent = (id : string) : void => {
        const updatetEvents = events.filter(x => x.id !== id);

        setEvents(updatetEvents);
    }

    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name , value} = e.target;

        setEventTime(state => ({...state, [name]: value.padStart(2, '0')}))
    }

  return (    
    <div className="calendar-app">
        <div className="calendar">
            <h1 className="heading">Calendar</h1>
            <div className="navigate-date">
                <h2 className="month">{monthsOfYear[currentMonth]}, </h2>
                <h2 className="year">{currentYear}</h2>
                <div className="buttons">
                    <i className="bx bx-chevron-left" onClick={prevMonth} />
                    <i className="bx bx-chevron-right" onClick={nextMonth}></i>
                </div>
            </div>
            <div className="weekdays">
                
                {daysOwWeek.map((x, i) => 
                    <span key={i}>{x}</span>
                )}
            </div>
            <div className="days">
            {[...Array(firstDayOfMonth).keys()].map((_, i) => <span key={`empty-${i}`}/>)}
            {[...Array(daysInMonth).keys()].map((x) => 
                <span key={x + 1} 
                    className={ x + 1 === currentDate.getDate() && 
                        currentMonth === currentDate.getMonth() && 
                        currentYear === currentDate.getFullYear() ? "current-day" : ""}
                        onClick={() => handleDayClick(x + 1)}
                        >
                        {x + 1}                        
                </span>)}
            </div>
        </div>
        <div className="events">
            {
                showEventPopup && (
                    <div className="event-popup">
                        <div className="time-input">
                            <div className="event-popup-time">Time</div>
                            <input 
                                type="number" 
                                name="hours" 
                                min={0} 
                                max={24}
                                 className="hours" 
                                 value={eventTime.hours}
                                 onChange={handleTimeChange}
                            />
                            <input 
                                type="number" 
                                name="minutes" 
                                min={0} 
                                max={60} 
                                className="minutes" 
                                value={eventTime.minutes}
                                onChange={handleTimeChange}
                            />
                        </div>
                        <textarea 
                            placeholder="Enter Event Text (Maximum 60 Characters)" 
                            name="" 
                            id=""
                            value={eventText}
                            onChange={(e) => {
                                if (e.target.value.length <= 60) {
                                    setEventText(e.target.value);
                                }                                
                            }}
                        >                                
                        </textarea>
                        <button className="event-popup-btn" onClick={handleEvenSubmit}>{editingEvent ? "Update Event" : "Add Event"}</button>
                        <button className="close-event-popup" onClick={handleClosePopup}>
                            <i className="bx bx-x"></i>
                        </button>
                    </div>
                )
            }

            {events.map((e) => (
                <div key={e.id} className="event">
                    <div className="event-date-wrapper">
                        <div className="event-data">{`${monthsOfYear[e.data.getMonth()]} ${e.data.getDate()}, ${e.data.getFullYear()}`}</div>
                        <div className="event-time">{e.time}</div>
                    </div>
                    <div className="event-text">
                        {e.text}
                    </div>
                    <div className="event-buttons">
                        <i className="bx bxs-edit-alt" onClick={() => handleEditEvent(e)}></i>
                        <i className="bx bxs-message-alt-x" onClick={() => handleDeletEvent(e.id)}></i>
                    </div>
                </div>
            ))}
        </div>
    </div>   
  )
}

export default CalendaApp

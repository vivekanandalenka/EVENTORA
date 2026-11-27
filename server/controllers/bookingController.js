
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const OTP = require('../models/Otp');
const { sendBookingEmail, sendOTPEmail } = require('../utils/email');

const generateOTP = () =>
    Math.floor(100000 + Math.random() * 900000).toString();


// =====================================
// SEND BOOKING OTP
// =====================================
exports.sendBookingOTP = async (req, res) => {
    try {
        const otp = generateOTP();

        await OTP.findOneAndDelete({
            email: req.user.email,
            action: 'event_booking'
        });

        await OTP.create({
            email: req.user.email,
            otp,
            action: 'event_booking'
        });

        await sendOTPEmail(
            req.user.email,
            otp,
            'event_booking'
        );

        res.json({
            message: 'OTP sent successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error sending OTP',
            error: error.message
        });
    }
};


// =====================================
// BOOK EVENT
// =====================================
exports.bookEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;

        if (!eventId || !otp) {
            return res.status(400).json({
                message: 'Event ID and OTP are required'
            });
        }

        // Verify OTP
        const validOTP = await OTP.findOne({
            email: req.user.email,
            otp,
            action: 'event_booking'
        });

        if (!validOTP) {
            return res.status(400).json({
                message: 'Invalid or expired OTP for booking'
            });
        }

        // Find event
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        if (event.availableSeats <= 0) {
            return res.status(400).json({
                message: 'No seats available'
            });
        }

        // Check previous booking
        const existingBooking = await Booking.findOne({
            userId: req.user.id,
            eventId
        });

        if (existingBooking && existingBooking.status !== 'cancelled') {
            return res.status(400).json({
                message: 'You have already booked this event'
            });
        }

        // Create booking
        const booking = await Booking.create({
            userId: req.user.id,
            eventId,
            status: 'pending',
            paymentStatus: 'not_paid',
            amount: event.ticketPrice
        });

        // Delete OTP after successful booking
        await OTP.deleteOne({
            _id: validOTP._id
        });

        res.status(201).json({
            message: 'Booking request submitted successfully',
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            error: error.message
        });
    }
};


// =====================================
// CONFIRM BOOKING (ADMIN ONLY)
// =====================================
exports.confirmBooking = async (req, res) => {
    try {
        // Only admin can confirm booking
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                message: 'Only admin can confirm bookings'
            });
        }

        const { paymentStatus } = req.body;

        const booking = await Booking.findById(req.params.id)
            .populate('userId')
            .populate('eventId');

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        if (booking.status === 'confirmed') {
            return res.status(400).json({
                message: 'Booking is already confirmed'
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                message: 'Cancelled booking cannot be confirmed'
            });
        }

        const event = await Event.findById(
            booking.eventId._id
        );

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        if (event.availableSeats <= 0) {
            return res.status(400).json({
                message: 'No seats available'
            });
        }

        booking.status = 'confirmed';

        if (paymentStatus) {
            booking.paymentStatus = paymentStatus;
        }

        await booking.save();

        // Reduce available seats
        event.availableSeats -= 1;
        await event.save();

        // Send confirmation email
        await sendBookingEmail(
            booking.userId.email,
            booking.userId.name,
            booking.eventId.title
        );

        res.json({
            message: 'Booking confirmed successfully',
            booking
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            error: error.message
        });
    }
};


// =====================================
// GET MY BOOKINGS
// =====================================
exports.getMyBookings = async (req, res) => {
    try {
        let bookings;

        if (req.user.role === 'admin') {
            bookings = await Booking.find()
                .populate('eventId')
                .populate('userId', 'name email')
                .sort({ createdAt: -1 });
        } else {
            bookings = await Booking.find({
                userId: req.user.id
            })
                .populate('eventId')
                .sort({ createdAt: -1 });
        }

        res.json(bookings);

    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            error: error.message
        });
    }
};


// =====================================
// CANCEL BOOKING
// =====================================
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(
            req.params.id
        );

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        // Check permission
        if (
            booking.userId.toString() !== req.user.id &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                message: 'Not authorized'
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({
                message: 'Booking is already cancelled'
            });
        }

        const wasConfirmed =
            booking.status === 'confirmed';

        booking.status = 'cancelled';

        await booking.save();

        // Restore seat only if booking was confirmed
        if (wasConfirmed) {
            const event = await Event.findById(
                booking.eventId
            );

            if (event) {
                event.availableSeats += 1;
                await event.save();
            }
        }

        res.json({
            message: 'Booking cancelled successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            error: error.message
        });
    }
};

import { NextResponse } from 'next/server'
import { MongoClient, ObjectId } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'

const uri = process.env.MONGO_URL
let client
let db

async function connectDB() {
  if (db) return db
  
  try {
    client = new MongoClient(uri)
    await client.connect()
    db = client.db('mun_conference')
    console.log('✅ Connected to MongoDB')
    return db
  } catch (error) {
    console.error('❌ MongoDB connection error:', error)
    throw error
  }
}

// GET /api/registrations - Get all registrations
export async function GET(request) {
  try {
    const database = await connectDB()
    const registrations = database.collection('registrations')
    
    const allRegistrations = await registrations.find({}).toArray()
    
    return NextResponse.json({
      success: true,
      registrations: allRegistrations
    })
  } catch (error) {
    console.error('Error fetching registrations:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch registrations' },
      { status: 500 }
    )
  }
}

// POST /api/registrations - Create new registration
export async function POST(request) {
  try {
    const database = await connectDB()
    const registrations = database.collection('registrations')
    
    const body = await request.json()
    
    // Create registration document
    const registration = {
      id: uuidv4(),
      ...body,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    const result = await registrations.insertOne(registration)
    
    return NextResponse.json({
      success: true,
      registration: registration,
      message: 'Registration submitted successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating registration:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create registration' },
      { status: 500 }
    )
  }
}

// PUT /api/registrations/:id - Update registration status
export async function PUT(request) {
  try {
    const database = await connectDB()
    const registrations = database.collection('registrations')
    
    const body = await request.json()
    const { id, status } = body
    
    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    const result = await registrations.updateOne(
      { id: id },
      { 
        $set: { 
          status: status,
          updatedAt: new Date().toISOString()
        } 
      }
    )
    
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Registration not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Registration status updated successfully'
    })
  } catch (error) {
    console.error('Error updating registration:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update registration' },
      { status: 500 }
    )
  }
}

// DELETE /api/registrations/:id - Delete registration
export async function DELETE(request) {
  try {
    const database = await connectDB()
    const registrations = database.collection('registrations')
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Missing registration ID' },
        { status: 400 }
      )
    }
    
    const result = await registrations.deleteOne({ id: id })
    
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Registration not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Registration deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting registration:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete registration' },
      { status: 500 }
    )
  }
}
const Agent = require("../models/Agent");
const Complaint = require("../models/Complaint");

// Assign complaint to agent
exports.assignComplaint = async (req, res) => {
  try {
    const { customerId, agentId, complaintId } = req.body;
    if (!customerId || !agentId || !complaintId) {
      return res.status(400).json({ msg: "customerId, agentId, and complaintId are required" });
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ msg: "Complaint not found" });
    }

    const newAgent = new Agent({ customerId, agentId, complaintId });
    const saved = await newAgent.save();

    complaint.agent = agentId;
    await complaint.save();

    res.status(201).json({ ...saved.toObject(), complaintDetails: complaint });
  } catch (err) {
    res.status(500).json({ msg: "Server Error" });
  }
};

// Get complaints assigned to agent
exports.getAgentComplaints = async (req, res) => {
  try {
    const complaints = await Agent.find({ agentId: req.params.id })
      .populate("complaintId")
      .populate("customerId");
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ msg: "Server Error" });
  }
};
